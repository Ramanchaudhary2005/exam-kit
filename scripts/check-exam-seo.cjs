// Run after npm run build. Verifies 60 canonical presets, the CDS guide,
// rendered metadata, indexable sitemap URLs and actual jump targets.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const Module = require('node:module');
const ts = require('typescript');
const root = path.resolve(__dirname, '..');
const originalResolve = Module._resolveFilename;

Module._resolveFilename = function (request, parent, ...rest) {
  return originalResolve.call(this, request.startsWith('@/') ? path.join(root, 'src', request.slice(2)) : request, parent, ...rest);
};
require.extensions['.ts'] = (module, filename) => {
  const result = ts.transpileModule(fs.readFileSync(filename, 'utf8'), {
    compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020, esModuleInterop: true },
    fileName: filename,
  });
  module._compile(result.outputText, filename);
};

const { EXAMS, searchExams } = require('../src/data/searchIndex.ts');
const { SEO_PAGES, getCanonicalSlugForPage, getPrimaryRootSlugForExam, getSeoPageBySlug, getPageExamPreset, getExamSearchHref } = require('../src/config/seoPages.ts');
const { getExamIntentSlots, getDocumentAnchor } = require('../src/config/examSearchIntent.ts');
const sitemap = fs.readFileSync(path.join(root, '.next/server/app/sitemap.xml.body'), 'utf8');
const sitemapUrls = new Set([...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map(match => match[1]));
const site = 'https://examresizer.online';

assert.equal(EXAMS.length, 60);
const canonicalExams = new Set();
for (const exam of EXAMS) {
  const slug = getPrimaryRootSlugForExam(exam.id);
  assert.ok(slug, exam.id);
  assert.ok(!canonicalExams.has(slug), 'duplicate canonical slug ' + slug);
  canonicalExams.add(slug);

  const page = getSeoPageBySlug(slug);
  assert.equal(getCanonicalSlugForPage(page), slug);
  assert.match(page.metaTitle, /signature/i, exam.id);
  assert.match(page.metaTitle, /photo/i, exam.id);
  assert.match(page.h1, /signature/i, exam.id);
  assert.match(page.h1, /photo/i, exam.id);

  const html = fs.readFileSync(path.join(root, '.next/server/app', slug + '.html'), 'utf8');
  assert.match(html, new RegExp('<link rel="canonical" href="' + site + '/' + slug + '"'));
  assert.ok(sitemapUrls.has(site + '/' + slug), slug + ' missing from sitemap');
  assert.match(html, /<title>[^<]*signature[^<]*<\/title>/i);
  const slots = getExamIntentSlots(exam);
  assert.ok(slots.length, 'no actual photo/signature shortcuts for ' + exam.id);
  for (const slot of slots) {
    assert.ok(exam.documents[slot.key]);
    const anchor = getDocumentAnchor(slot.key);
    assert.ok(html.includes('href="#' + anchor + '"'), slug + ' missing jump link ' + anchor);
    assert.ok(html.includes('id="' + anchor + '"'), slug + ' missing real tool slot ' + anchor);
    if (exam.documents[slot.key].captureMode === 'live_camera') {
      assert.match(slot.label, /Live Photo Guide/);
      assert.doesNotMatch(slot.label, /Photo Resizer/);
    }
  }
}
assert.match(getSeoPageBySlug('up-police-signature-resizer').metaDescription, /30–50 KB/);
assert.doesNotMatch(getSeoPageBySlug('up-police-signature-resizer').metaDescription, /5–20 KB/);
assert.equal(getSeoPageBySlug('cds-photo-signature-resizer').source.checked, '15 December 2026');

// Verify new recruitment slots and respective canonical sources, not shared banking assumptions.
for (const [id, expected] of [["nabard_grade_a", {"photo": {"min": 20, "max": 50}, "live_photo": null, "signature": {"min": 10, "max": 20}, "left_thumb": {"min": 20, "max": 50}, "handwritten_declaration": {"min": 50, "max": 100}}], ["nscl_recruitment", {"photo": {"min": 20, "max": 50}, "live_photo": null, "signature": {"min": 10, "max": 20}, "left_thumb": {"min": 20, "max": 50}, "handwritten_declaration": {"min": 50, "max": 100}, "supporting_documents_pdf": {"max": 500}}], ["bank_of_maharashtra_go", {"photo": {"min": 20, "max": 50}, "live_photo": null, "signature": {"min": 10, "max": 20}, "left_thumb": {"min": 20, "max": 50}, "handwritten_declaration": {"min": 50, "max": 100}}], ["rcf_recruitment", {"photo": {"min": 20, "max": 50}, "live_photo": null, "signature": {"min": 10, "max": 20}, "left_thumb": {"min": 20, "max": 50}, "handwritten_declaration": {"min": 50, "max": 100}, "supporting_documents_pdf": {"max": 500}}], ["ippb_cyber_security", {"photo": {"min": 20, "max": 50}, "live_photo": null, "signature": {"min": 10, "max": 20}, "left_thumb": {"min": 20, "max": 50}, "handwritten_declaration": {"min": 50, "max": 100}, "supporting_documents_pdf": {"max": 500}}], ["nhpc_recruitment", {"photo": {"max": 49}, "signature": {"max": 24}, "certificates_pdf": {"min": 100, "max": 400}}], ["up_police_si_asi", {"photo": null, "signature": {"min": 30, "max": 50}}], ["icg_ac_2028", {"photo": {"min": 100, "max": 200}, "live_photo": null, "signature": {"min": 80, "max": 150}}], ["ladakh_lssssb", {"photo": {"min": 5, "max": 1000}, "signature": {"min": 3, "max": 1000}}]]) {
  const exam = EXAMS.find(e => e.id === id);
  for (const [key, range] of Object.entries(expected)) assert.deepEqual(exam.documents[key].sizeKB, range);
  const page = getSeoPageBySlug(getPrimaryRootSlugForExam(id));
  assert.equal(page.source.checked, id === 'up_police_si_asi' ? '1 January 2027' : '24 December 2026');
  if (exam.documents.live_photo) assert.equal(exam.documents.live_photo.captureMode, 'live_camera');
}
// Independently checked December 29 recruitment-specific ranges.
for (const [id, expected] of Object.entries({"crpf_paramedical": {"photo": {"min": 50, "max": 100}, "signature": {"min": 50, "max": 100}, "certificate": {"min": 100, "max": 500}}, "eastern_railway_apprentice": {"photo": {"min": 20, "max": 50}, "signature": {"min": 10, "max": 40}, "left_thumb": {"min": 10, "max": 40}, "certificates_pdf": {"min": 100, "max": 300}}, "tgpsc_technical": {"photo": {"min": 100, "max": 200}, "signature": {"min": 20, "max": 30}, "live_photo": null}, "kea_agriculture": {"photo": {"min": 50, "max": 200}, "signature": {"min": 50, "max": 70}}})) {
  const exam = EXAMS.find(e => e.id === id);
  for (const [key, range] of Object.entries(expected)) assert.deepEqual(exam.documents[key].sizeKB, range);
  const page = getSeoPageBySlug(getPrimaryRootSlugForExam(id));
  assert.equal(page.source.checked, '29 December 2026');
}
assert.equal(EXAMS.find(e => e.id === 'crpf_paramedical').documents.photo.actualCaptureDateRequired, true);
assert.equal(EXAMS.find(e => e.id === 'eastern_railway_apprentice').documents.photo.dpi, 100);
assert.equal(EXAMS.find(e => e.id === 'tgpsc_technical').documents.live_photo.captureMode, 'live_camera');
for (const [query, id] of [
  ['सीआरपीएफ पैरामेडिकल फोटो', 'crpf_paramedical'],
  ['पूर्वी रेलवे अप्रेंटिस हस्ताक्षर', 'eastern_railway_apprentice'],
  ['टीजीपीएससी टेक्निकल फोटो', 'tgpsc_technical'],
  ['केईए कृषि अधिकारी सिग्नेचर', 'kea_agriculture'],
]) assert.equal(searchExams(query, 1)[0]?.exam.id, id, query);
const pg = EXAMS.find(exam => exam.id === 'cuet_pg_2027');
const pgPage = getSeoPageBySlug('cuet-pg-photo-signature-resizer');
assert.equal(pgPage.examId, pg.id);
assert.deepEqual(pg.documents.photo.sizeKB, { min: 10, max: 200 });
assert.deepEqual(pg.documents.signature.sizeKB, { min: 15, max: 25 });
assert.equal(pg.documents.live_photo.captureMode, 'live_camera');
assert.equal(pg.documents.live_photo.required, true);
assert.equal(pg.documents.photo.dpi, null);
assert.equal(pg.documents.signature.dpi, null);
assert.equal(pg.documents.class_10_certificate, undefined);
for (const key of ['disability_udid_certificate', 'writing_limitation_certificate']) {
  assert.equal(pg.documents[key].required, false);
  assert.deepEqual(pg.documents[key].sizeKB, { min: 50, max: 300 });
}
const pgHtml = fs.readFileSync(path.join(root, '.next/server/app/cuet-pg-photo-signature-resizer.html'), 'utf8');
assert.match(pgHtml, /id="exam-doc-live_photo"/);
assert.match(pgHtml, /15–25 KB/);
assert.match(pgHtml, /10–50 KB/);
assert.match(pgHtml, /4–30 KB/);
assert.match(pgHtml, /फोटो/);
assert.doesNotMatch(pgHtml, /id="exam-doc-class_10_certificate"/);
assert.match(pgHtml, /CUET_PG_Information_Bulletin_db3ff863f3.pdf/);
const sharedHtml = fs.readFileSync(path.join(root, '.next/server/app/cuet-ugc-net-photo-resizer.html'), 'utf8');
assert.doesNotMatch(sharedHtml, /CUET Mandatory/);
assert.ok(sharedHtml.includes('/cuet-pg-photo-signature-resizer'));
const groupD = EXAMS.find(exam => exam.id === 'rrb_group_d');
const sharedRrb = EXAMS.find(exam => exam.id === 'rrb');
assert.equal(getSeoPageBySlug('rrb-group-d-photo-signature-resizer').examId, groupD.id);
assert.equal(getSeoPageBySlug('rrb-ntpc-image-resizer').examId, sharedRrb.id);
assert.ok(!sharedRrb.aliases.includes('RRB Group D'));
assert.ok(!sharedRrb.name.includes('Group D'));
assert.equal(groupD.documents.photo.captureMode, 'live_camera');
assert.equal(groupD.documents.photo.fileType, 'none');
assert.deepEqual(groupD.documents.signature.sizeKB, { min: 30, max: 49 });
assert.equal(groupD.documents.signature.dimensionsPx.minWidth, 140);
assert.equal(groupD.documents.signature.dimensionsPx.minHeight, 60);
assert.equal(groupD.documents.signature.dimensionsPx.strict, false);
assert.equal(groupD.documents.sc_st_travel_certificate.required, false);
assert.equal(groupD.documents.sc_st_travel_certificate.sizeKB.max, 399);
const groupDHtml = fs.readFileSync(path.join(root, '.next/server/app/rrb-group-d-photo-signature-resizer.html'), 'utf8');
assert.match(groupDHtml, /CEN 09\/2025/);
assert.match(groupDHtml, /30–49 KB/);
assert.match(groupDHtml, /window now closed/);
assert.match(groupDHtml, /रेलवे ग्रुप डी/);
assert.match(groupDHtml, /639054049190206941.pdf/);
assert.doesNotMatch(groupDHtml, /id="exam-doc-photo"[^]*?<input[^>]+type="file"[^]*?<h2[^>]+>Candidate Signature/);
const barc = EXAMS.find(exam => exam.id === 'barc_oces_dgfs_2027');
const barcPage = getSeoPageBySlug('barc-photo-signature-resizer');
assert.equal(barcPage.examId, barc.id);
assert.deepEqual(barc.documents.photo.sizeKB, { min: 20, max: 50 });
assert.deepEqual(barc.documents.signature.sizeKB, { min: 10, max: 20 });
assert.equal(barc.documents.photo.dimensionsPx.strict, false);
assert.equal(barc.documents.signature.dimensionsPx.strict, false);
assert.equal(barc.documents.photo.dpi, null);
assert.equal(barc.documents.signature.dpi, null);
const barcHtml = fs.readFileSync(path.join(root, '.next/server/app/barc-photo-signature-resizer.html'), 'utf8');
assert.match(barcHtml, /more than 10 KB/);
assert.match(barcHtml, /OCES_DGFS-2027.pdf/);
const jee = EXAMS.find(exam => exam.id === 'jee_main_2027');
const cuet = EXAMS.find(exam => exam.id === 'nta_jee_cuet_net');
const jeePage = getSeoPageBySlug('jee-main-photo-resizer');
assert.equal(jeePage.examId, jee.id);
assert.deepEqual(jee.documents.photo.sizeKB, { min: 10, max: 200 });
assert.deepEqual(jee.documents.signature.sizeKB, { min: 10, max: 100 });
assert.equal(jee.documents.live_photo.captureMode, 'live_camera');
assert.equal(jee.documents.live_photo.required, true);
assert.equal(jee.documents.class_10_certificate.required, true);
assert.deepEqual(jee.documents.class_10_certificate.sizeKB, { min: 50, max: 300 });
assert.equal(jee.documents.photo.dpi, null);
assert.equal(jee.documents.signature.dpi, null);
assert.deepEqual(cuet.documents.signature.sizeKB, { min: 4, max: 50, safeMax: 30 });
assert.equal(getSeoPageBySlug('cuet-ugc-net-photo-resizer').examId, cuet.id);
assert.ok(getSeoPageBySlug('neet-jee-photo-resizer').examIds.includes(jee.id));
const jeeHtml = fs.readFileSync(path.join(root, '.next/server/app/jee-main-photo-resizer.html'), 'utf8');
assert.match(jeeHtml, /id="exam-doc-live_photo"/);
assert.match(jeeHtml, /10–100 KB/);
assert.match(jeeHtml, /लाइव फोटो/);
assert.match(jeeHtml, /202610241890224107.pdf/);
assert.doesNotMatch(jeeHtml, /CUET Mandatory/);
const cds = getSeoPageBySlug('cds-photo-signature-resizer');
assert.equal(getCanonicalSlugForPage(cds), cds.slug);
assert.equal(cds.focusDocumentKey, 'signature');
assert.deepEqual(Object.keys(getPageExamPreset(cds, EXAMS.find(exam => exam.id === 'upsc')).documents), ['signature', 'photo']);
const cdsHtml = fs.readFileSync(path.join(root, '.next/server/app', cds.slug + '.html'), 'utf8');
assert.match(cdsHtml, /<title>CDS Signature Resizer &amp; Photo Resizer/);
assert.ok(cdsHtml.includes('href="https://www.upsc.gov.in/active-examinations/combined-defence-services-examination-i-2027/"'));
assert.ok(cdsHtml.includes('id="exam-doc-signature"'));
assert.ok(cdsHtml.includes('id="exam-doc-photo"'));
assert.ok(cdsHtml.indexOf('id="exam-doc-signature"') < cdsHtml.indexOf('id="exam-doc-photo"'));
assert.ok(sitemapUrls.has(site + '/' + cds.slug));

for (const [query, examId, suffix] of [
  ["नाबार्ड ग्रेड ए हस्ताक्षर रीसाइज़र", "nabard_grade_a", "/nabard-grade-a-photo-signature-resizer#exam-doc-signature"],
  ["राष्ट्रीय बीज निगम हस्ताक्षर रीसाइज़र", "nscl_recruitment", "/national-seeds-corporation-photo-signature-resizer#exam-doc-signature"],
  ["बैंक ऑफ महाराष्ट्र हस्ताक्षर रीसाइज़र", "bank_of_maharashtra_go", "/bank-of-maharashtra-photo-signature-resizer#exam-doc-signature"],
  ["आरसीएफ हस्ताक्षर रीसाइज़र", "rcf_recruitment", "/rcf-photo-signature-resizer#exam-doc-signature"],
  ["आईपीपीबी हस्ताक्षर रीसाइज़र", "ippb_cyber_security", "/ippb-photo-signature-resizer#exam-doc-signature"],
  ["एनएचपीसी हस्ताक्षर रीसाइज़र", "nhpc_recruitment", "/nhpc-photo-signature-resizer#exam-doc-signature"],
  ["यूपी पुलिस एएसआई लिपिक हस्ताक्षर रीसाइज़र", "up_police_si_asi", "/up-police-si-asi-signature-resizer#exam-doc-signature"],
  ["इंडियन कोस्ट गार्ड असिस्टेंट कमांडेंट हस्ताक्षर रीसाइज़र", "icg_ac_2028", "/coast-guard-ac-photo-signature-resizer#exam-doc-signature"],
  ["लद्दाख हस्ताक्षर रीसाइज़र", "ladakh_lssssb", "/ladakh-lssssb-photo-signature-resizer#exam-doc-signature"],

  ["NABARD Grade A signature resizer", "nabard_grade_a", "/nabard-grade-a-photo-signature-resizer#exam-doc-signature"],
  ["NABARD Grade A image resize", "nabard_grade_a", "/nabard-grade-a-photo-signature-resizer#exam-doc-photo"],
  ["NABARD image resize", "nabard_grade_a", "/nabard-grade-a-photo-signature-resizer#exam-doc-photo"],
  ["NABARD Grade A 2026 image resize", "nabard_grade_a", "/nabard-grade-a-photo-signature-resizer#exam-doc-photo"],
  ["NABARD Assistant Manager image resize", "nabard_grade_a", "/nabard-grade-a-photo-signature-resizer#exam-doc-photo"],
  ["NABARD Grade A 2027 image resize", "nabard_grade_a", "/nabard-grade-a-photo-signature-resizer#exam-doc-photo"],
  ["National Seeds Corporation signature resizer", "nscl_recruitment", "/national-seeds-corporation-photo-signature-resizer#exam-doc-signature"],
  ["National Seeds Corporation image resize", "nscl_recruitment", "/national-seeds-corporation-photo-signature-resizer#exam-doc-photo"],
  ["NSCL image resize", "nscl_recruitment", "/national-seeds-corporation-photo-signature-resizer#exam-doc-photo"],
  ["NSC Recruitment image resize", "nscl_recruitment", "/national-seeds-corporation-photo-signature-resizer#exam-doc-photo"],
  ["National Seeds Corporation Recruitment 2026 image resize", "nscl_recruitment", "/national-seeds-corporation-photo-signature-resizer#exam-doc-photo"],
  ["NSCL Recruitment 2026 image resize", "nscl_recruitment", "/national-seeds-corporation-photo-signature-resizer#exam-doc-photo"],
  ["NSC 2026 image resize", "nscl_recruitment", "/national-seeds-corporation-photo-signature-resizer#exam-doc-photo"],
  ["RECTT/2/NSC/2026 image resize", "nscl_recruitment", "/national-seeds-corporation-photo-signature-resizer#exam-doc-photo"],
  ["Bank of Maharashtra signature resizer", "bank_of_maharashtra_go", "/bank-of-maharashtra-photo-signature-resizer#exam-doc-signature"],
  ["Bank of Maharashtra image resize", "bank_of_maharashtra_go", "/bank-of-maharashtra-photo-signature-resizer#exam-doc-photo"],
  ["Bank of Maharashtra Generalist Officer image resize", "bank_of_maharashtra_go", "/bank-of-maharashtra-photo-signature-resizer#exam-doc-photo"],
  ["Bank of Maharashtra Scale II image resize", "bank_of_maharashtra_go", "/bank-of-maharashtra-photo-signature-resizer#exam-doc-photo"],
  ["BOM Generalist Officer image resize", "bank_of_maharashtra_go", "/bank-of-maharashtra-photo-signature-resizer#exam-doc-photo"],
  ["BOM Scale II image resize", "bank_of_maharashtra_go", "/bank-of-maharashtra-photo-signature-resizer#exam-doc-photo"],
  ["Bank of Maharashtra Recruitment 2026 image resize", "bank_of_maharashtra_go", "/bank-of-maharashtra-photo-signature-resizer#exam-doc-photo"],
  ["RCF Recruitment signature resizer", "rcf_recruitment", "/rcf-photo-signature-resizer#exam-doc-signature"],
  ["RCF Recruitment image resize", "rcf_recruitment", "/rcf-photo-signature-resizer#exam-doc-photo"],
  ["RCF image resize", "rcf_recruitment", "/rcf-photo-signature-resizer#exam-doc-photo"],
  ["RCFL image resize", "rcf_recruitment", "/rcf-photo-signature-resizer#exam-doc-photo"],
  ["RCF Operator Chemical Trainee image resize", "rcf_recruitment", "/rcf-photo-signature-resizer#exam-doc-photo"],
  ["RCFL Operator image resize", "rcf_recruitment", "/rcf-photo-signature-resizer#exam-doc-photo"],
  ["Rashtriya Chemicals and Fertilizers image resize", "rcf_recruitment", "/rcf-photo-signature-resizer#exam-doc-photo"],
  ["RCF Various Posts image resize", "rcf_recruitment", "/rcf-photo-signature-resizer#exam-doc-photo"],
  ["RCF Recruitment 2026 image resize", "rcf_recruitment", "/rcf-photo-signature-resizer#exam-doc-photo"],
  ["IPPB Cyber Security Experts signature resizer", "ippb_cyber_security", "/ippb-photo-signature-resizer#exam-doc-signature"],
  ["IPPB Cyber Security Experts image resize", "ippb_cyber_security", "/ippb-photo-signature-resizer#exam-doc-photo"],
  ["IPPB image resize", "ippb_cyber_security", "/ippb-photo-signature-resizer#exam-doc-photo"],
  ["India Post Payments Bank image resize", "ippb_cyber_security", "/ippb-photo-signature-resizer#exam-doc-photo"],
  ["IPPB Recruitment image resize", "ippb_cyber_security", "/ippb-photo-signature-resizer#exam-doc-photo"],
  ["IPPB Cyber Security image resize", "ippb_cyber_security", "/ippb-photo-signature-resizer#exam-doc-photo"],
  ["IPPB Recruitment 2026 image resize", "ippb_cyber_security", "/ippb-photo-signature-resizer#exam-doc-photo"],
  ["NHPC signature resizer", "nhpc_recruitment", "/nhpc-photo-signature-resizer#exam-doc-signature"],
  ["NHPC image resize", "nhpc_recruitment", "/nhpc-photo-signature-resizer#exam-doc-photo"],
  ["NHPC Recruitment image resize", "nhpc_recruitment", "/nhpc-photo-signature-resizer#exam-doc-photo"],
  ["NHPC 2026 image resize", "nhpc_recruitment", "/nhpc-photo-signature-resizer#exam-doc-photo"],
  ["NHPC Trainee Engineer image resize", "nhpc_recruitment", "/nhpc-photo-signature-resizer#exam-doc-photo"],
  ["NHPC Trainee Officer image resize", "nhpc_recruitment", "/nhpc-photo-signature-resizer#exam-doc-photo"],
  ["NHPC GATE image resize", "nhpc_recruitment", "/nhpc-photo-signature-resizer#exam-doc-photo"],
  ["NHPC Recruitment 2027 image resize", "nhpc_recruitment", "/nhpc-photo-signature-resizer#exam-doc-photo"],
  ["UP Police SI Confidential signature resizer", "up_police_si_asi", "/up-police-si-asi-signature-resizer#exam-doc-signature"],
  ["UP Police SI Confidential image resize", "up_police_si_asi", "/up-police-si-asi-signature-resizer#exam-doc-photo"],
  ["UP Police SI image resize", "up_police_si_asi", "/up-police-si-asi-signature-resizer#exam-doc-photo"],
  ["UP SI image resize", "up_police_si_asi", "/up-police-si-asi-signature-resizer#exam-doc-photo"],
  ["UP Police ASI image resize", "up_police_si_asi", "/up-police-si-asi-signature-resizer#exam-doc-photo"],
  ["UP Police ASI Clerk image resize", "up_police_si_asi", "/up-police-si-asi-signature-resizer#exam-doc-photo"],
  ["UP Police ASI Accounts image resize", "up_police_si_asi", "/up-police-si-asi-signature-resizer#exam-doc-photo"],
  ["UP Police Confidential SI image resize", "up_police_si_asi", "/up-police-si-asi-signature-resizer#exam-doc-photo"],
  ["UP Police SI ASI image resize", "up_police_si_asi", "/up-police-si-asi-signature-resizer#exam-doc-photo"],
  ["UP SI Confidential image resize", "up_police_si_asi", "/up-police-si-asi-signature-resizer#exam-doc-photo"],
  ["UP ASI Clerk image resize", "up_police_si_asi", "/up-police-si-asi-signature-resizer#exam-doc-photo"],
  ["UP ASI Accounts image resize", "up_police_si_asi", "/up-police-si-asi-signature-resizer#exam-doc-photo"],
  ["UP Police SI 2026 image resize", "up_police_si_asi", "/up-police-si-asi-signature-resizer#exam-doc-photo"],
  ["UP Police ASI 2026 image resize", "up_police_si_asi", "/up-police-si-asi-signature-resizer#exam-doc-photo"],
  ["Indian Coast Guard Assistant Commandant signature resizer", "icg_ac_2028", "/coast-guard-ac-photo-signature-resizer#exam-doc-signature"],
  ["Indian Coast Guard Assistant Commandant image resize", "icg_ac_2028", "/coast-guard-ac-photo-signature-resizer#exam-doc-photo"],
  ["Coast Guard AC image resize", "icg_ac_2028", "/coast-guard-ac-photo-signature-resizer#exam-doc-photo"],
  ["ICG AC image resize", "icg_ac_2028", "/coast-guard-ac-photo-signature-resizer#exam-doc-photo"],
  ["ICG Assistant Commandant image resize", "icg_ac_2028", "/coast-guard-ac-photo-signature-resizer#exam-doc-photo"],
  ["Coast Guard Assistant Commandant 2028 image resize", "icg_ac_2028", "/coast-guard-ac-photo-signature-resizer#exam-doc-photo"],
  ["ICG AC 2028 image resize", "icg_ac_2028", "/coast-guard-ac-photo-signature-resizer#exam-doc-photo"],
  ["CGCAT 2028 image resize", "icg_ac_2028", "/coast-guard-ac-photo-signature-resizer#exam-doc-photo"],
  ["Indian Coast Guard AC image resize", "icg_ac_2028", "/coast-guard-ac-photo-signature-resizer#exam-doc-photo"],
  ["Ladakh LSSSSB signature resizer", "ladakh_lssssb", "/ladakh-lssssb-photo-signature-resizer#exam-doc-signature"],
  ["Ladakh LSSSSB image resize", "ladakh_lssssb", "/ladakh-lssssb-photo-signature-resizer#exam-doc-photo"],
  ["LSSSSB image resize", "ladakh_lssssb", "/ladakh-lssssb-photo-signature-resizer#exam-doc-photo"],
  ["Ladakh Graduate Recruitment image resize", "ladakh_lssssb", "/ladakh-lssssb-photo-signature-resizer#exam-doc-photo"],
  ["Ladakh LSSSSB Graduate image resize", "ladakh_lssssb", "/ladakh-lssssb-photo-signature-resizer#exam-doc-photo"],
  ["LSSSSB 2026 image resize", "ladakh_lssssb", "/ladakh-lssssb-photo-signature-resizer#exam-doc-photo"],
  ["LSSSSB 2026 01 image resize", "ladakh_lssssb", "/ladakh-lssssb-photo-signature-resizer#exam-doc-photo"],
  ["Ladakh Subordinate Services Staff Selection Board image resize", "ladakh_lssssb", "/ladakh-lssssb-photo-signature-resizer#exam-doc-photo"],

  ['CDS signature resizer', 'upsc', '/cds-photo-signature-resizer#exam-doc-signature'],
  ['CDS photo resize', 'upsc', '/cds-photo-signature-resizer#exam-doc-photo'],
  ['CUET PG 2027 photo resizer', 'cuet_pg_2027', '/cuet-pg-photo-signature-resizer#exam-doc-photo'],
  ['CUET PG image resize', 'cuet_pg_2027', '/cuet-pg-photo-signature-resizer#exam-doc-photo'],
  ['CUET PG signature resizer', 'cuet_pg_2027', '/cuet-pg-photo-signature-resizer#exam-doc-signature'],
  ['सीयूईटी पीजी हस्ताक्षर रीसाइज़र', 'cuet_pg_2027', '/cuet-pg-photo-signature-resizer#exam-doc-signature'],
  ['CUET PG २०२७ फोटो रीसाइज़र', 'cuet_pg_2027', '/cuet-pg-photo-signature-resizer#exam-doc-photo'],
  ['CUET UG signature resizer', 'nta_jee_cuet_net', '/cuet-ugc-net-photo-resizer#exam-doc-signature'],
  ['UGC NET photo resizer', 'nta_jee_cuet_net', '/cuet-ugc-net-photo-resizer#exam-doc-photo'],
  ['RRB Group D image resize', 'rrb_group_d', '/rrb-group-d-photo-signature-resizer#exam-doc-photo'],
  ['Railway Group D signature resizer', 'rrb_group_d', '/rrb-group-d-photo-signature-resizer#exam-doc-signature'],
  ['रेलवे ग्रुप डी हस्ताक्षर रीसाइज़र', 'rrb_group_d', '/rrb-group-d-photo-signature-resizer#exam-doc-signature'],
  ['रेलवे समूह डी फोटो का आकार', 'rrb_group_d', '/rrb-group-d-photo-signature-resizer#exam-doc-photo'],
  ['RRB Level 1 photo resizer', 'rrb_group_d', '/rrb-group-d-photo-signature-resizer#exam-doc-photo'],
  ['RRB NTPC image resize', 'rrb', '/rrb-ntpc-image-resizer#exam-doc-photo'],
  ['RRB ALP signature resizer', 'rrb', '/rrb-ntpc-image-resizer#exam-doc-signature'],
  ['RRB JE signature resizer', 'rrb', '/rrb-ntpc-image-resizer#exam-doc-signature'],
  ['BARC image resize', 'barc_oces_dgfs_2027', '/barc-photo-signature-resizer#exam-doc-photo'],
  ['BARC OCES 2027 signature resizer', 'barc_oces_dgfs_2027', '/barc-photo-signature-resizer#exam-doc-signature'],
  ['BARC 2027 photo resizer', 'barc_oces_dgfs_2027', '/barc-photo-signature-resizer#exam-doc-photo'],
  ['JEE Main 2027 signature resizer', 'jee_main_2027', '/jee-main-photo-resizer#exam-doc-signature'],
  ['JEE Main photo resizer', 'jee_main_2027', '/jee-main-photo-resizer#exam-doc-photo'],
  ['CUET UG signature resizer', 'nta_jee_cuet_net', '/cuet-ugc-net-photo-resizer#exam-doc-signature'],
  ['UGC NET photo resizer', 'nta_jee_cuet_net', '/cuet-ugc-net-photo-resizer#exam-doc-photo'],
  ['GATE photo resizer', 'gate', '/gate-photo-resizer#exam-doc-photo'],
  ['TNPSC signature resizer', 'tnpsc', '/tnpsc-image-resizer#exam-doc-signature'],
  ['BPSC signature resizer', 'bpsc', '/bpsc-image-resizer#exam-doc-signature_en'],
  ['UP Police photo resizer', 'up_police', '/up-police-signature-resizer#exam-doc-photo'],
]) {
  assert.equal(searchExams(query, 1)[0]?.exam.id, examId, query);
  assert.equal(getExamSearchHref(examId, query), suffix);
}

// December 30: independent cycle-specific rules, no invented signature sizes.
const uiic = EXAMS.find(e => e.id === 'uiic_assistant');
assert.equal(uiic.documents.signature.sizeKB, null);
assert.equal(uiic.documents.signature.dimensionsPx, null);
assert.equal(uiic.documents.live_photo.captureMode, 'live_camera');
assert.deepEqual(uiic.documents.left_thumb.sizeKB, { min: 20, max: 50 });
assert.deepEqual(uiic.documents.handwritten_declaration.sizeKB, { min: 50, max: 100 });
const mhc = EXAMS.find(e => e.id === 'madras_high_court');
assert.deepEqual(mhc.documents.photo.dimensionsPx, { width: 200, height: 230, strict: true });
assert.deepEqual(mhc.documents.signature.dimensionsPx, { width: 140, height: 60, strict: true });
assert.equal(mhc.documents.signature.sizeKB.max, 19);
assert.equal(mhc.documents.certificates_pdf.sizeKB.max, 199);
assert.equal(mhc.documents.certificates_pdf.grayscale, true);
const jk = EXAMS.find(e => e.id === 'jkssb_si');
assert.equal(jk.documents.photo.fileType, 'none');
assert.deepEqual(jk.documents.signature.sizeKB, { min: 10, max: 20 });
assert.equal(jk.documents.signature.dimensionsPx, null);
assert.equal(jk.documents.certificates_pdf.sizeKB.max, 200);
for (const [query, id] of [['यूआईआईसी असिस्टेंट हस्ताक्षर','uiic_assistant'], ['मद्रास हाई कोर्ट फोटो','madras_high_court'], ['जेकेएसएसबी एसआई सिग्नेचर','jkssb_si']]) {
  assert.equal(searchExams(query, 1)[0]?.exam.id, id);
  assert.ok(getExamSearchHref(id, query).startsWith('/' + getPrimaryRootSlugForExam(id) + '#exam-doc-'));
}
// December 31 verified cycle coverage.
const oicl = EXAMS.find(e => e.id === 'oicl_ao');
assert.deepEqual(oicl.documents.photo.sizeKB, { min: 20, max: 50 });
assert.equal(oicl.documents.live_photo.captureMode, 'live_camera');
assert.deepEqual(oicl.documents.signature.sizeKB, { min: 10, max: 20 });
assert.deepEqual(oicl.documents.signature.dimensionsPx, { width: 140, height: 60, strict: false });
assert.deepEqual(oicl.documents.left_thumb.sizeKB, { min: 20, max: 50 });
assert.deepEqual(oicl.documents.handwritten_declaration.sizeKB, { min: 50, max: 100 });
const constable = EXAMS.find(e => e.id === 'jkssb_constable');
assert.equal(constable.documents.photo.fileType, 'none');
assert.equal(constable.documents.signature.dimensionsPx, null);
assert.deepEqual(constable.documents.signature.sizeKB, { min: 10, max: 20 });
assert.equal(constable.documents.certificates_pdf.sizeKB.max, 200);
const constablePage = getSeoPageBySlug('jkssb-constable-signature-resizer');
for (const notice of ['15/2026','16/2026','17/2026']) assert.ok(constablePage.usageSteps.some(step => step.includes(notice)));
const upSiPage = getSeoPageBySlug('up-police-si-asi-signature-resizer');
assert.match(upSiPage.usageSteps[0], /4 January 2027; 7 January/);
assert.match(upSiPage.usageSteps[1], /17 January 2027; 20 January/);
assert.equal(upSiPage.source.checked, '1 January 2027');
for (const [query,id] of [['ओआईसीएल एओ हस्ताक्षर','oicl_ao'],['जेकेएसएसबी कांस्टेबल सिग्नेचर','jkssb_constable'],['यूपी पुलिस सिविल एसआई हस्ताक्षर','up_police_si_asi'],['UP Police Civil SI signature','up_police_si_asi'],['UP Police SI Confidential signature','up_police_si_asi']]) {
  assert.equal(searchExams(query,1)[0]?.exam.id,id,query);
  assert.ok(getExamSearchHref(id,query).startsWith('/'+getPrimaryRootSlugForExam(id)+'#exam-doc-'));
}
// Check both search intents for each primary, existing exam alias. The
// destination remains a single page with different anchors per document.
for (const exam of EXAMS) {
  for (const kind of ['photo', 'signature']) {
    const query = exam.aliases[0] + ' ' + kind + ' resizer';
    assert.equal(searchExams(query, 1)[0]?.exam.id, exam.id, query);
    assert.ok(getExamSearchHref(exam.id, query).startsWith('/' + getPrimaryRootSlugForExam(exam.id) + '#exam-doc-'), query);
  }
}
const home = fs.readFileSync(path.join(root, '.next/server/app/index.html'), 'utf8');
const directory = fs.readFileSync(path.join(root, '.next/server/app/all-government-exams.html'), 'utf8');
for (const slug of canonicalExams) {
  assert.ok(home.includes('href="/' + slug + '"'), 'home missing ' + slug);
  assert.ok(directory.includes('href="/' + slug + '"'), 'directory missing ' + slug);
}
assert.ok(home.includes('href="/cds-photo-signature-resizer"'));
assert.ok(directory.includes('href="/cds-photo-signature-resizer"'));
for (const slug of ['barc-photo-signature-resizer', 'cds-photo-signature-resizer', 'up-police-signature-resizer', 'jee-main-photo-resizer', 'rrb-group-d-photo-signature-resizer', 'cuet-pg-photo-signature-resizer']) {
  assert.ok(home.includes('href="/' + slug + '"'));
  assert.ok(directory.includes('href="/' + slug + '"'));
}
assert.ok(home.indexOf('id="featured-exams"') < home.indexOf('aria-label="Tool modes"'));
assert.ok(home.includes('href="/tools/pdf-compress"'));
// Jan 1: direct crawler-visible priority links and PDF tools, with source-backed FAQs.
const featured = require('../src/config/featuredExamLinks.ts').FEATURED_EXAM_LINKS;
const prioritized = ['up-police-si-asi-signature-resizer','cuet-pg-photo-signature-resizer','barc-photo-signature-resizer','oicl-ao-photo-signature-resizer'];
assert.deepEqual(featured.slice(0,4).map(x => x.href), prioritized.map(x => '/'+x));
assert.equal(new Set(featured.map(x=>x.href)).size, featured.length);
for (const slug of prioritized) {
  const page = getSeoPageBySlug(slug);
  assert.equal(page.source.checked,'1 January 2027');
  assert.ok(home.indexOf('href="/'+slug+'"') < home.indexOf('id="popular-pdf-tools"'));
  assert.ok(page.faqs.some(f => /reject|exactly 10 KB/i.test(f.q)));
}
for (const max of [100,200]) {
  const slug = `compress-pdf-to-${max}kb`;
  assert.ok(home.includes('href="/'+slug+'"'));
  const page = getSeoPageBySlug(slug);
  assert.equal(page.maxKB,max);
  assert.ok(page.faqs.some(f => f.q.includes(`below ${max} KB`)));
  assert.doesNotMatch(page.heroSpecPill,/â€¢/);
  const html=fs.readFileSync(path.join(root,'.next/server/app',slug+'.html'),'utf8');
  assert.match(html,new RegExp(`below ${max} KB`));
}
for (const slug of [...prioritized,'compress-pdf-to-100kb','compress-pdf-to-200kb']) {
  assert.ok(sitemap.includes(`<loc>${site}/${slug}</loc>\n<lastmod>2027-01-01`), `updated lastmod ${slug}`);
}


// Every sitemap URL must match its own server-rendered canonical. This also
// catches inherited homepage canonicals on About/Contact/policy pages.
for (const url of sitemapUrls) {
  const pathname = new URL(url).pathname.replace(/^\//, '');
  const htmlPath = path.join(root, '.next/server/app', (pathname || 'index') + '.html');
  // Reviews are dynamic so real ratings can be served without rebuilding.
  if (pathname === 'reviews' && !process.env.REVIEW_TEST_BASE_URL) {
    console.log('Review canonical is checked separately against the running app.');
    continue;
  }
  const html = pathname === 'reviews'
    ? require('node:child_process').execFileSync('curl', ['-fsS', process.env.REVIEW_TEST_BASE_URL + '/reviews'], { encoding: 'utf8' })
    : fs.readFileSync(htmlPath, 'utf8');
  const canonical = html.match(/<link rel="canonical" href="([^"]+)"/)?.[1];
  assert.ok(canonical, url);
  assert.equal(canonical.replace(/\/$/, ''), url.replace(/\/$/, ''), url);
  assert.doesNotMatch(html, /<meta name="robots" content="[^"]*noindex/i, url);
}
const canonicalExamPages = SEO_PAGES.filter(page => page.kind === 'exam' && getCanonicalSlugForPage(page) === page.slug);
assert.equal(canonicalExamPages.length, 61, 'avoid duplicate photo/signature doorway pages');
console.log(`SEO checks passed: ${canonicalExams.size} canonical preset pages + CDS guide, ${sitemapUrls.size} sitemap URLs, real rendered shortcut links, updated search-intent routes.`);

// Technical-audit regression: search client receives canonical paths rather than
// the full SEO registry; passport tool is discoverable from relevant routes.
const { getExamCanonicalHrefs } = require('../src/config/seoPages.ts');
const { getSearchHref } = require('../src/config/examSearchHref.ts');
const clientHrefs = getExamCanonicalHrefs();
assert.equal(Object.keys(clientHrefs).length, EXAMS.length);
for (const exam of EXAMS) {
  for (const query of [exam.name, exam.name + ' signature', exam.name + ' photo', 'CDS signature']) {
    assert.equal(getSearchHref(exam.id, query, clientHrefs[exam.id]), getExamSearchHref(exam.id, query));
  }
}
for (const slug of ['index', 'all-government-exams', 'image-compressor', 'resize-image-to-100kb']) {
  const html = fs.readFileSync(path.join(root, '.next/server/app', slug + '.html'), 'utf8');
  assert.ok(html.includes('href="/passport-size-photo-maker"'), slug + ' missing direct passport tool link');
}
console.log('Technical audit: canonical client paths and 4 passport links verified.');

// January keyword work: keep the existing four URLs, preserve their real
// file-size presets, and ensure bilingual, truthful answers and cross-links.
const improvedKeywords = [
  ['compress-image-to-20kb', 10, 20],
  ['compress-image-to-50kb', 20, 50],
  ['resize-image-to-100kb', undefined, 100],
];
for (const [slug, min, max] of improvedKeywords) {
  const page = getSeoPageBySlug(slug);
  assert.equal(page.minKB, min);
  assert.equal(page.maxKB, max);
  assert.ok(page.usageSteps.some(step => /[\u0900-\u097F]/.test(step)));
  assert.ok(page.faqs.some(faq => /[\u0900-\u097F]/.test(faq.q)));
  assert.doesNotMatch(page.metaDescription, /exact/i);
  assert.doesNotMatch(page.heroSpecPill, /â€¢/);
  assert.ok(home.includes('href="/'+slug+'"'));
  assert.ok(sitemap.includes(`<loc>${site}/${slug}</loc>\n<lastmod>2027-01-01`));
  const html = fs.readFileSync(path.join(root, '.next/server/app', slug+'.html'), 'utf8');
  for (const other of improvedKeywords.map(p=>p[0]).filter(s=>s!==slug)) assert.ok(html.includes('href="/'+other+'"'));
}
const sscKeywordPage = getSeoPageBySlug('ssc-photo-signature-resizer');
assert.equal(getCanonicalSlugForPage(sscKeywordPage), 'ssc-photo-signature-resizer');
assert.match(sscKeywordPage.metaTitle,/CGL.*CHSL.*GD.*MTS/);
assert.equal(sscKeywordPage.source.checked,'1 January 2027');
assert.match(sscKeywordPage.toolNotice,/4×2 cm/);
assert.ok(sscKeywordPage.faqs.some(f=>/कैसे/.test(f.q)));
assert.deepEqual(EXAMS.find(e=>e.id==='ssc').documents.signature.sizeKB,{min:10,max:20});
assert.deepEqual(EXAMS.find(e=>e.id==='ssc').documents.signature.dimensionsPx,{width:709,height:236,strict:false});
assert.equal(EXAMS.find(e=>e.id==='ssc').documents.photo.captureMode,'live_camera');
assert.ok(sitemap.includes(`<loc>${site}/ssc-photo-signature-resizer</loc>\n<lastmod>2027-01-01`));
console.log('Keyword optimization: all four pages, bilingual guides, preset and canonical links verified.');

// January 1: two separate recruitment presets plus a source-qualified DSSSB update.
const junior = EXAMS.find(e => e.id === 'jkssb_junior_assistant');
assert.deepEqual(junior.documents.signature.sizeKB,{min:10,max:20});
assert.equal(junior.documents.signature.dimensionsPx,null);
assert.equal(junior.documents.photo.captureMode,'live_camera');
assert.equal(junior.documents.photo.fileType,'none');
assert.deepEqual(junior.documents.certificates_pdf.sizeKB,{max:200});
const npcil = EXAMS.find(e => e.id === 'npcil_maps');
assert.deepEqual(npcil.documents.photo.sizeKB,{max:50});
assert.deepEqual(npcil.documents.signature.sizeKB,{max:20});
assert.equal(npcil.documents.photo.dimensionsPx.minWidth,125);
assert.equal(npcil.documents.photo.dimensionsPx.minHeight,165);
assert.equal(npcil.documents.signature.dimensionsPx.minWidth,125);
assert.equal(npcil.documents.signature.dimensionsPx.minHeight,80);
for (const doc of Object.values(npcil.documents)) {
  assert.equal(doc.dimensionsPx.strict,false);
  assert.ok(doc.dimensionsPx.width>=doc.dimensionsPx.minWidth && doc.dimensionsPx.height>=doc.dimensionsPx.minHeight);
  assert.deepEqual(doc.acceptedFormats,['image/jpeg']);
}
const dsssb = EXAMS.find(e => e.id === 'dsssb');
assert.deepEqual(dsssb.documents.signature.sizeKB,{min:1,max:20});
assert.deepEqual(dsssb.documents.signature.dimensionsPx,{width:140,height:110,strict:true});
assert.deepEqual(dsssb.documents.postcard_photo.sizeKB,{min:50,max:300});
assert.equal(dsssb.documents.left_thumb.sizeKB,null);
assert.equal(dsssb.documents.right_thumb.sizeKB,null);
const dsssbPage = getSeoPageBySlug('dsssb-image-resizer');
assert.match(dsssbPage.toolNotice, /NOT verified/);
assert.match(dsssbPage.toolNotice, /110×140 px JPG signature up to 40 KB/);
assert.equal(dsssbPage.toolNoticeLink.href,'/tools/image-resizer');
const janSlugs = ['jkssb-junior-assistant-signature-resizer','npcil-maps-photo-signature-resizer','dsssb-image-resizer'];
for (const slug of janSlugs) {
  const page = getSeoPageBySlug(slug);
  assert.equal(page.source.checked,'1 January 2027');
  assert.ok(sitemap.includes(`<loc>${site}/${slug}</loc>\n<lastmod>2027-01-01`), slug + ' sitemap update');
  assert.ok(page.faqs.some(q => /[\u0900-\u097f]/.test(q.q)));
  assert.ok(home.includes('href="/'+slug+'"'));
  assert.ok(directory.includes('href="/'+slug+'"'));
}
for (const [query,id,doc] of [['जेकेएसएसबी जूनियर असिस्टेंट हस्ताक्षर','jkssb_junior_assistant','signature'],['JKSSB Junior Secretariat Assistant photo','jkssb_junior_assistant','photo'],['एनपीसीआईएल मैप्स फोटो','npcil_maps','photo'],['NPCIL MAPS signature','npcil_maps','signature'],['डीएसएसएसबी हस्ताक्षर','dsssb','signature']]) {
  assert.equal(searchExams(query,1)[0]?.exam.id,id,query);
  assert.equal(getExamSearchHref(id,query),'/'+getPrimaryRootSlugForExam(id)+'#exam-doc-'+doc);
}
assert.equal(sitemapUrls.size,87);
const dsssbHtml = fs.readFileSync(path.join(root,'.next/server/app/dsssb-image-resizer.html'),'utf8');
assert.match(dsssbHtml,/NOT verified for advertisement 07\/2026/);
assert.ok(dsssbHtml.includes('href="/tools/image-resizer"'));
console.log('January 1: JKSSB Junior Assistant, NPCIL MAPS, DSSSB source and search checks passed.');

// UPSSSC 01-Exam/2027 uses OTR images, not a new file upload preset.
const otrGuideSlug = 'upsssc-assistant-deputy-controller-2027-otr-guide';
const otrGuide = getSeoPageBySlug(otrGuideSlug);
assert.equal(otrGuide.kind, 'guide');
assert.equal(otrGuide.examId, undefined);
assert.equal(getCanonicalSlugForPage(otrGuide), otrGuideSlug);
assert.match(otrGuide.heroSpecPill, /No fresh upload/);
assert.equal(otrGuide.source.checked, '2 January 2027');
assert.ok(sitemap.includes(`<loc>${site}/${otrGuideSlug}</loc>\n<lastmod>2027-01-02`));
const otrHtml = fs.readFileSync(path.join(root, '.next/server/app', otrGuideSlug + '.html'), 'utf8');
assert.match(otrHtml, /No fresh upload/);
assert.match(otrHtml, /Application photo, signature/);
assert.doesNotMatch(otrHtml, /type="file"|Exam Upload Presets|Preset Specification Summary|\"@type\":\"WebApplication/);
for (const slug of ['index', 'all-government-exams', 'upsssc-pet-image-resizer']) {
  const html = fs.readFileSync(path.join(root, '.next/server/app', slug + '.html'), 'utf8');
  assert.ok(html.includes('href="/'+otrGuideSlug+'"'), slug + ' missing OTR guide link');
}
console.log('UPSSSC OTR guide: accurate no-upload guidance, linked, canonical and schema verified.');


// Jan 2 HSSC and Navy: no invented current numerical requirements or duplicate presets.
const hssc = getSeoPageBySlug('hssc-image-resizer');
const navy = getSeoPageBySlug('indian-navy-ssc-officer-photo-document-guide');
assert.equal(hssc.primaryExamId,'hssc_haryana');
assert.match(hssc.toolNotice,/NOT verified for advertisements 01–09\/2027/);
assert.equal(navy.kind,'guide');
assert.equal(navy.examId,undefined);
assert.match(navy.heroSpecPill,/JPG\/TIFF/);
for (const page of [hssc,navy]) {
  assert.equal(page.source.checked,'2 January 2027');
  assert.equal(getCanonicalSlugForPage(page),page.slug);
  assert.ok(sitemap.includes(`<loc>${site}/${page.slug}</loc>
<lastmod>2027-01-02`));
  assert.ok(home.includes('href="/'+page.slug+'"'));
  assert.ok(directory.includes('href="/'+page.slug+'"'));
  assert.ok(page.faqs.some(f=>/[ऀ-ॿ]/.test(f.q)));
}
const navyHtml = fs.readFileSync(path.join(root,'.next/server/app',navy.slug+'.html'),'utf8');
assert.doesNotMatch(navyHtml,/type="file"|Exam Upload Presets|Preset Specification Summary/);
assert.match(navyHtml,/Custom JPG image resizer/);
const hsscHtml = fs.readFileSync(path.join(root,'.next/server/app',hssc.slug+'.html'),'utf8');
assert.match(hsscHtml,/NOT verified for advertisements/);
assert.match(hsscHtml,/Name \+ Date/);
console.log('HSSC and Navy source-backed current cycle guides verified.');
