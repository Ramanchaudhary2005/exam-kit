import type { DocumentSpec, ExamPreset } from '@/types/contract';

/**
 * Short, recognisable names for the existing preset families. Keep this
 * separate from the engine dataset: SEO labels must never alter file rules.
 */
const EXAM_SEARCH_NAMES: Record<string, string> = {
  nabard_grade_a: "NABARD Grade A 2026", nscl_recruitment: "National Seeds Corporation 2026", bank_of_maharashtra_go: "Bank of Maharashtra Generalist Officer 2026\u201327", rcf_recruitment: "RCF Recruitment 2026\u201327", ippb_cyber_security: "IPPB Cyber Security Experts 2026", nhpc_recruitment: "NHPC Recruitment 2026", up_police_si_asi: "UP Police SI / ASI 2026", icg_ac_2028: "Indian Coast Guard Assistant Commandant 2028", ladakh_lssssb: "Ladakh LSSSSB Graduate Recruitment 2026",
  upsc: 'UPSC', barc_oces_dgfs_2027: 'BARC OCES/DGFS 2027', ssc: 'SSC', rrb: 'Railway RRB', rrb_group_d: 'RRB Group D / Level 1', india_post_gds: 'India Post GDS',
  banking_ibps_sbi: 'IBPS & SBI', afcat: 'AFCAT', agniveer: 'Army & Navy Agniveer',
  crpf: 'CRPF', neet_ug: 'NEET UG', jee_main_2027: 'JEE Main 2027', cuet_pg_2027: 'CUET PG 2027', nta_jee_cuet_net: 'CUET UG & UGC NET',
  gate: 'GATE 2027', ctet: 'CTET', dsssb: 'DSSSB', up_police: 'UP Police',
  delhi_police: 'Delhi Police', punjab_police: 'Punjab Police',
  bihar_police_csbc: 'Bihar Police Constable', bihar_police_bpssc: 'Bihar Police SI',
  psssb_punjab: 'PSSSB Patwari & Clerk', rssb_rajasthan: 'Rajasthan Patwari / CET',
  upsssc: 'UPSSSC PET / Lekhpal', hssc_haryana: 'HSSC Haryana CET', bssc_bihar: 'BSSC',
  mpesb_vyapam: 'MPESB / Vyapam', uppsc: 'UPPSC', bpsc: 'BPSC', ppsc: 'PPSC',
  hpsc: 'HPSC', rpsc: 'RPSC', mppsc: 'MPPSC', mpsc: 'MPSC', tnpsc: 'TNPSC',
  jpsc: 'JPSC', wbcs: 'WBCS / WBPSC', gpsc: 'GPSC', kpsc: 'KPSC Kerala',
};

const EXAM_TITLE_CONTEXT: Record<string, string> = {
  upsc: 'CSE, NDA, CDS, CAPF',
  ssc: 'CGL, CHSL, MTS, GD',
  rrb: 'NTPC, ALP, JE',
  banking_ibps_sbi: 'PO, Clerk, RBI, LIC',
  afcat: '01/2027',
  up_police: 'Constable 2026',
  gate: 'IIT Madras',
  bssc_bihar: 'Inter Level, CGL',
  mppsc: 'MP PCS',
  rpsc: 'RAS',
  uppsc: 'UP PCS, RO ARO',
  hpsc: 'HCS',
};

export function getExamSearchName(exam: ExamPreset): string {
  return EXAM_SEARCH_NAMES[exam.id] ?? exam.name;
}

function kbText(spec: DocumentSpec): string {
  const range = spec.sizeKB;
  if (!range) return '';
  // The data's min/max always describe the primary preset. 'noticeMin' can
  // be a legacy portal fallback (not the current UP Police notice).
  const min = range.min ?? range.noticeMin;
  const max = range.max ?? range.noticeMax;
  if (min != null && max != null) return `${min}–${max} KB`;
  if (max != null) return `up to ${max} KB`;
  return min != null ? `at least ${min} KB` : '';
}

export interface ExamIntentSlot {
  key: string;
  label: string;
  details: string;
  type: 'photo' | 'signature' | 'combined';
}

/** Only expose real slots. A live-only photo is a guide, not a fake uploader. */
export function getExamIntentSlots(exam: ExamPreset, name = getExamSearchName(exam)): ExamIntentSlot[] {
  const entries = Object.entries(exam.documents);
  const combined = entries.find(([, spec]) => spec.specialTool === 'mpesb_combined_template');
  if (combined) {
    return [{
      key: combined[0], label: `${name} Photo & Signature Template Resizer`,
      details: [kbText(combined[1]), '3-box photo, signature & declaration'].filter(Boolean).join(' • '),
      type: 'combined',
    }];
  }

  const photos = entries.filter(([key]) => key === 'photo' || key === 'postcard_photo' || key === 'live_photo');
  const signatures = entries.filter(([key]) => key.startsWith('signature'));
  const photoSlots: ExamIntentSlot[] = photos.map(([key, spec]) => {
    const liveOnly = spec.captureMode === 'live_camera' || spec.fileType === 'none';
    const label = liveOnly
      ? `${name} Live Photo Guide`
      : key === 'postcard_photo' ? `${name} Postcard Photo Resizer` : `${name} Photo Resizer`;
    const details = liveOnly ? 'Capture in the official portal or app; no file upload'
      : [kbText(spec), spec.captureMode === 'upload_and_live' ? 'Check live capture requirements too' : exam.id === 'hssc_haryana' ? 'Generic preset; verify 2027 portal' : exam.id === 'dsssb' ? 'Existing preset; verify current OARS' : 'Photo upload preset'].filter(Boolean).join(' • ');
    return { key, label, details, type: 'photo' };
  });
  const signatureSlots: ExamIntentSlot[] = signatures.map(([key, spec]) => ({
    key,
    label: `${name} Signature Resizer${key === 'signature_en' ? ' (English)' : key === 'signature_hi' ? ' (Hindi)' : ''}`,
    details: [kbText(spec), spec.specialTool === 'triple_signature' ? '3-signature sheet' : spec.specialTool === 'dual_script_sign' ? 'English + Hindi signature' : exam.id === 'hssc_haryana' ? 'Generic preset; verify 2027 portal' : exam.id === 'dsssb' ? 'Existing preset; verify current OARS' : 'Signature upload preset'].filter(Boolean).join(' • '),
    type: 'signature',
  }));
  return [...photoSlots, ...signatureSlots];
}

export function getExamSearchHeading(exam: ExamPreset, name = getExamSearchName(exam)): string {
  const slots = getExamIntentSlots(exam, name);
  if (slots.some((slot) => slot.type === 'combined')) return `${name} Photo & Signature Template Resizer`;
  const photo = exam.documents.photo ?? exam.documents.postcard_photo;
  const hasSignature = slots.some((slot) => slot.type === 'signature');
  if (photo?.captureMode === 'live_camera' || photo?.fileType === 'none') {
    return hasSignature ? `${name} Signature Resizer & Live Photo Guide` : `${name} Live Photo Guide`;
  }
  if (photo && hasSignature) return `${name} Photo & Signature Resizer`;
  return hasSignature ? `${name} Signature Resizer` : `${name} Document Resizer`;
}

export function getExamSearchTitle(exam: ExamPreset): string {
  const heading = getExamSearchHeading(exam);
  const context = EXAM_TITLE_CONTEXT[exam.id];
  return `${heading}${context ? ` (${context})` : ''} | ExamResizer`;
}

export function getExamSearchDescription(exam: ExamPreset): string {
  const name = getExamSearchName(exam);
  const slots = getExamIntentSlots(exam, name);
  if (slots.some((slot) => slot.type === 'combined')) {
    return `${name} photo and signature tool: create the combined photo, signature and declaration sheet with the exam preset. Free in your browser.`;
  }
  const photo = slots.find((slot) => slot.type === 'photo');
  const signature = slots.find((slot) => slot.type === 'signature');
  const photoSpec = photo && exam.documents[photo.key];
  const signatureSpec = signature && exam.documents[signature.key];
  const photoText = photoSpec && (photoSpec.captureMode === 'live_camera' || photoSpec.fileType === 'none')
    ? 'live photo instructions'
    : photoSpec ? `photo${kbText(photoSpec) ? ` (${kbText(photoSpec)})` : ''}` : '';
  const signatureText = signatureSpec ? `signature${kbText(signatureSpec) ? ` (${kbText(signatureSpec)})` : ''}` : '';
  if (photoSpec?.captureMode === 'live_camera' || photoSpec?.fileType === 'none') {
    return `${name} signature resizer${signatureSpec && kbText(signatureSpec) ? ` (${kbText(signatureSpec)})` : ''}, plus live photo capture instructions. Free, private browser processing.`;
  }
  const both = [photoText, signatureText].filter(Boolean).join(' and ');
  return `${name} photo and signature resizer: prepare ${both || 'exam documents'} with the listed presets. Free, private browser processing.`;
}

/** Stable fragment target; all slots remain on the one canonical exam page. */
export function getDocumentAnchor(docKey: string): string {
  return `exam-doc-${docKey}`;
}

export function isCdsQuery(query: string): boolean {
  return /\bcds(?:e)?\b|\bcombined defence services\b/i.test(query);
}
