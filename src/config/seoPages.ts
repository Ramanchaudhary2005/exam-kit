import { EXAMS, getExamById } from '@/data/searchIndex';
import { getSearchHref } from '@/config/examSearchHref';
import type { DocumentSpec, ExamPreset } from '@/types/contract';
import { getExamSearchHeading, getExamSearchTitle, getExamSearchDescription } from '@/config/examSearchIntent';

export type SeoPageKind =
  | 'exam'
  | 'dual_exam'
  | 'guide'
  | 'kb_image'
  | 'kb_pdf_compress'
  | 'kb_image_to_pdf'
  | 'directory';

export interface SeoFaqItem {
  q: string;
  a: string;
}

export interface SeoPageConfig {
  slug: string;
  kind: SeoPageKind;
  isSitelinkHub?: boolean;
  /** If set, this root slug is the canonical URL for that examId (used for sitemap & internal links). */
  primaryExamId?: string;
  /** Self-canonical only for an independently useful, exam-specific guide. */
  selfCanonical?: boolean;
  /** Use a focused subset of the existing preset rather than duplicating or changing engine rules. */
  documentKeys?: string[];
  searchName?: string;
  source?: { label: string; href: string; checked: string };
  additionalSources?: { label: string; href: string }[];
  /** Target examId in src/data/exams.json */
  examId?: string;
  /** For dual_exam toggles (e.g., NEET + JEE) */
  examIds?: string[];
  /** Primary document slot rendered above the fold */
  focusDocumentKey?: string;
  /** For KB utility pages */
  minKB?: number;
  maxKB?: number;
  h1: string;
  heroSpecPill: string;
  metaTitle: string;
  metaDescription: string;
  intro?: string;
  usageSteps?: string[];
  limitations?: string;
  toolNotice?: string;
  toolNoticeLink?: { label: string; href: string };
  rejectionReasons: string[];
  faqs: SeoFaqItem[];
  relatedSlugs: string[];
}

export const SEO_PAGES: SeoPageConfig[] = [
  {
    slug: 'hssc-image-resizer',
    kind: 'exam',
    examId: 'hssc_haryana',
    primaryExamId: 'hssc_haryana',
    focusDocumentKey: 'photo',
    h1: 'HSSC Haryana 2027 Photo & Signature Resizer – Group C, TGT, Police SI',
    heroSpecPill: 'White-background colour photo with name and date • Scanned signature • Confirm upload sizes',
    metaTitle: 'HSSC 2027 Photo & Signature Resizer | Group C, TGT & Police SI',
    metaDescription: 'Prepare HSSC 2027 photo with name and date, scanned signature and certificates. Group C, TGT and Police SI notices 01–09/2027; check current portal sizes.',
    source: { label: 'HSSC official advertisements 01–09/2027 (1 January 2027)', href: 'https://hssc.gov.in/advertisement', checked: '2 January 2027' },
    additionalSources: [
      { label: 'HSSC 01/2027, Chapter 16, p. 10 (photo and documents)', href: 'https://hssc.gov.in/file/ac1f23cd-a1e2-1e66-81a2-cdcb92880041/advertisements#page=10' },
      { label: 'HSSC 02/2027, Chapter 16, p. 10', href: 'https://www.hssc.gov.in/file/ac1f23cd-a1e2-1e66-81a2-cdcdc1cd0043/advertisements#page=10' },
      { label: 'HSSC 03/2027 TGT, p. 11 (copy of issuer notice)', href: 'https://www.adda247.com/jobs/wp-content/uploads/sites/22/2027/01/01085059/3-2027-TGT-mewat-and-ROH.pdf#page=11' },
      { label: 'HSSC 09/2027 Police SI, Chapter 7, p. 8', href: 'https://hssc.gov.in/file/ac1f23cd-a1e2-1e66-81a2-cdfb09910054/advertisements#page=8' },
    ],
    toolNotice: 'IMPORTANT: The KB, pixel, format and PDF targets in the existing presets below are generic, NOT verified for advertisements 01–09/2027. Do not treat them as mandatory. For the new applications, enter the actual portal limits in the adjustable image tool.',
    toolNoticeLink: { label: 'Adjustable image resizer', href: '/tools/image-resizer' },
    intro: 'HSSC issued nine recruitment advertisements on 1 January 2027. Applications for 01–08/2027, including Group C and TGT posts, are scheduled 11–23 January; 09/2027 Police SI (374 posts) runs 11–25 January 2027. All nine notices ask for a recent scanned colour photograph against a white background with the candidate name and photograph date clearly marked, a scanned signature, and applicable documents. The TGT advertisement has separate fee and correction dates. हरियाणा HSSC 2027: सफेद बैकग्राउंड वाली हाल की रंगीन फोटो पर नाम और फोटो की तारीख साफ लिखें; हस्ताक्षर व जरूरी प्रमाणपत्र तैयार रखें।',
    usageSteps: [
      'Start with a recent, clear colour photograph taken against a white background. Open the Name + Date guided tool, upload the photo, then enter your full name and the actual date the photograph was taken. Download the combined JPG and check the label is legible.',
      'Prepare a clear scan of your own signature. Keep education certificates from matriculation onward and applicable category documents, including the undertaking specified by your advertisement (Annexure IX for applicable Group C notices, VIII for TGT, V for Police SI).',
      'From 11 January, read the upload fields on the actual official application. Resize the labelled photo and signature using the adjustable image resizer, or compress a PDF only if the portal specifically accepts PDF. Verify the finished format, dimensions and size before submission.',
      'The 01–08 application deadline is 23 January; the Police SI deadline is 25 January. For TGT, fee payment closes 25 January and permitted corrections run 26–28 January. Check your own notice and do not confuse correction windows with application deadlines.',
    ],
    limitations: 'The notices establish the photo/name/date and signature requirements, but the new numeric file limits and dimensions are not confirmed. Existing HSSC preset ranges are legacy preparation targets, not confirmed 2027 requirements. The name/date tool adds the label to an existing photo; it does not replace a white-background photograph or establish official size, placement or acceptance. Check the portal after applications open.',
    rejectionReasons: [
      'Missing or unreadable name and actual photograph date, unclear face, or non-white background.',
      'Uploading an outdated, incorrect, or unreadable signature or missing applicable certificates and undertaking.',
      'Assuming a legacy preset or another advertisement’s file limits apply without checking the current portal.',
    ],
    faqs: [
      { q: 'What is the HSSC 2027 photo size and signature size?', a: 'The January notices require a recent white-background colour photo with name and date, and a scanned signature. Exact 2027 KB, pixels and file formats were not confirmed in the reviewed notices; follow the actual upload fields.' },
      { q: 'How do I add name and date to an HSSC photo?', a: 'Use the Name + Date guided tool, choose your recent white-background photograph, enter your name and actual photograph date, and download the combined JPG. Adjust the final file to the portal instructions.' },
      { q: 'When are HSSC Group C, TGT and Police SI applications open?', a: '01–08/2027 are scheduled 11–23 January; 09/2027 Police SI is scheduled 11–25 January 2027. TGT has separate fee and correction dates.' },
      { q: 'HSSC 2027 फोटो और हस्ताक्षर का साइज कितना है?', a: 'फोटो पर नाम और तारीख, सफेद बैकग्राउंड तथा स्कैन किया हुआ हस्ताक्षर जरूरी है। नए विज्ञापनों के KB और पिक्सल अभी पुष्टि नहीं हुए हैं; आवेदन पोर्टल के निर्देश देखें।' },
    ],
    relatedSlugs: ['image-compressor', 'signature-resizer', 'passport-size-photo-maker', 'all-government-exams'],
  },
  {
    slug: 'indian-navy-ssc-officer-photo-document-guide',
    kind: 'guide',
    selfCanonical: true,
    h1: 'Indian Navy SSC Officer January 2028 Photo & Document Upload Guide',
    heroSpecPill: 'Recent colour passport photograph • Original scanned documents • JPG/TIFF',
    metaTitle: 'Indian Navy SSC Officer Jan 2028 Photo & Document Upload Guide',
    metaDescription: 'Indian Navy SSC Jan 2028 (ST 28): apply 1 Jan–4 Feb 2027. Recent colour passport photo, scanned marksheets and certificates in JPG/TIFF; check portal size.',
    source: { label: 'Indian Navy SSC Officer January 2028 notice, §11.2, p. 2 (copy of issuer notice; direct PDF unavailable at check)', href: 'https://indianewjobs.com/wp-content/uploads/2026/12/SSC_Jan_28_Notification.pdf#page=2', checked: '2 January 2027' },
    additionalSources: [
      { label: 'Original issuer PDF (direct access unavailable at check)', href: 'https://www.joinindiannavy.gov.in/files/SSC_Jan_28_Notification.pdf' },
      { label: 'Official Indian Navy recruitment website', href: 'https://www.joinindiannavy.gov.in/' },
    ],
    toolNotice: 'The notice does not state numeric size or pixel limits. Our image tools export JPG, not TIFF. If the portal accepts JPG in your field, enter its actual upload limits in the adjustable tool.',
    toolNoticeLink: { label: 'Custom JPG image resizer', href: '/tools/image-resizer' },
    intro: 'Indian Navy Short Service Commission Officer January 2028 (ST 28) course: 270 tentative vacancies, applications scheduled 1 January–4 February 2027. Section 11.2 asks for a recent colour passport-size photograph and scanned originals of applicable educational and other documents in JPG/TIFF. This officer recruitment is separate from Agniveer recruitment. भारतीय नौसेना SSC Officer जनवरी 2028: रंगीन पासपोर्ट फोटो और मूल शैक्षणिक दस्तावेजों के स्कैन तैयार रखें; पोर्टल पर दिख रहे साइज और फॉर्मेट का पालन करें।',
    usageSteps: [
      'Prepare a recent colour passport-size photograph and scan the original applicable marksheets and documents clearly.',
      'The notice specifies marksheets through the fifth semester for regular BE/BTech, seventh for integrated courses, and all semesters for other degrees, as applicable. Keep proof of date of birth and applicable CGPA conversion and other certificates ready.',
      'Follow the official Navy application fields. If JPG is accepted, use the adjustable image resizer or image converter to meet the exact field limits while preserving legibility. For TIFF, use a TIFF-capable tool; ExamResizer does not export TIFF.',
      'Check each document preview before submitting the official application. Do not use Agniveer presets or guess a separate signature limit.',
    ],
    limitations: 'This is an informational guide, not a confirmed upload preset. Section 11.2 specifies JPG/TIFF but does not establish numeric KB or pixel limits or a separate signature requirement. No TIFF conversion or official application submission is performed here. If the portal displays additional requirements, follow those instructions.',
    rejectionReasons: [
      'Blurry or illegible photo, scanned copy missing parts of an original document, or incorrect format for the particular field.',
      'Missing applicable marksheets, DOB proof or required CGPA conversion/certificates.',
      'Using an unrelated Agniveer upload preset or treating an inferred file size as official.',
    ],
    faqs: [
      { q: 'What is the Indian Navy SSC Officer Jan 2028 photo size?', a: 'The notice asks for a recent colour passport-size photograph, with documents in JPG/TIFF. No numeric KB or pixel limits are stated in §11.2; use the actual application field limits.' },
      { q: 'What documents should I scan for Navy SSC Officer?', a: 'The relevant original marksheets, DOB proof, applicable CGPA conversion and certificates, and a recent photo. Follow the exact document list for your qualification and entry.' },
      { q: 'Can ExamResizer create TIFF files or a Navy SSC signature preset?', a: 'No. Our adjustable image tools export JPG, and the reviewed notice does not specify a separate signature size. Use a TIFF-capable tool if required.' },
      { q: 'नेवी SSC Officer 2028 फोटो और दस्तावेज का साइज क्या है?', a: 'नोटिस में JPG/TIFF और हाल की रंगीन पासपोर्ट फोटो का निर्देश है। निश्चित KB या पिक्सल नहीं दिए गए हैं। आवेदन पोर्टल के निर्देश देखें।' },
    ],
    relatedSlugs: ['image-compressor', 'passport-size-photo-maker', 'agniveer-image-resizer', 'all-government-exams'],
  },
  {
    slug: 'upsssc-assistant-deputy-controller-2027-otr-guide',
    kind: 'guide',
    selfCanonical: true,
    h1: 'UPSSSC Assistant Deputy Controller 2027 Photo, Signature & OTR Guide',
    heroSpecPill: 'OTR photo and signature auto-filled • No fresh upload in the mains form',
    metaTitle: 'UPSSSC Assistant Deputy Controller 2027 Photo, Signature & OTR Guide',
    metaDescription: 'UPSSSC 01-Exam/2027: 105 posts, applications 15 Jan–5 Feb 2027. Photo and signature come from OTR; no fresh upload or resize is required for this mains form.',
    source: {
      label: 'UPSSSC advertisement 01-Exam/2027, dated 1 January 2027, §3(ii), p. 7 (issuer PDF; direct access unavailable at check)',
      href: 'https://upsssc.gov.in/ViewPdf.aspx?ropTJRYN83gVoPTV+148LjPqsrs45NedcnQ+dPA1aTA=',
      checked: '2 January 2027',
    },
    additionalSources: [
      { label: 'Mirror of the 33-page issuer notice, p. 7 (OTR photo/signature procedure)', href: 'https://www.resultbharat.com/NOTICE/UPSSSC-Advt.No-01-2027-Notification.pdf#page=7' },
      { label: 'Second copy of the issuer notice, p. 1 (dates and posts)', href: 'https://quicksarkari.org/wp-content/uploads/2027/01/UPSSSC_Assistant_Deputy_Controller_Advt_01-Exam-2027_Notification_QuickSarkari.pdf#page=1' },
      { label: 'Official UPSSSC application website', href: 'https://upsssc.gov.in/' },
    ],
    intro: 'Assistant Deputy Controller (सहायक उपनियंत्रक), Directorate of Civil Defence: 105 vacancies. Applications are scheduled for 15 January–5 February 2027; fee adjustment and permitted corrections end 11 February 2027. The mains recruitment requires One-Time Registration (OTR), and a valid PET 2025 or PET 2026 score. सहायक उपनियंत्रक भर्ती में फोटो व हस्ताक्षर OTR से स्वतः आएंगे; इस मुख्य परीक्षा के आवेदन में नया फोटो या हस्ताक्षर अपलोड नहीं करना है।',
    usageSteps: [
      'If you do not already have an OTR number, complete the Commission’s OTR registration before applying. Check the actual OTR upload instructions for a new file; these are separate from the mains notice.',
      'When the application opens on 15 January 2027, select advertisement 01-Exam/2027 in Live Advertisement on the official UPSSSC site and authenticate with your OTR number.',
      'Check your prefilled photograph and signature. Section 3(ii), page 7, says these cannot be altered in the mains form; view them and continue. Do not resize or upload a second photo or signature for this form.',
      'Enter educational and other required details and retain the applicable certificates. This notice does not specify a fresh certificate PDF file-size limit for the described application procedure.',
      'OTR पहले पूरा करें, आधिकारिक आवेदन में पहले से दिख रहे फोटो व हस्ताक्षर जाँचें, फिर आगे बढ़ें। यदि OTR विवरण गलत है, तो आयोग के वर्तमान निर्देश देखें।',
    ],
    limitations: 'This is an informational guide, not an upload preset. The January advertisement does not specify new photo/signature KB, dimensions, DPI or a file format for the mains form. Do not use generic UPSSSC PET file sizes as requirements for this recruitment. Follow any updated directions when the application opens.',
    rejectionReasons: [
      'Using an invalid OTR number or not checking the prefilled photograph and signature.',
      'Assuming an old PET resizing preset applies to this mains form.',
      'Missing the 5 February application deadline or assuming the 11 February correction deadline allows a fresh application.',
    ],
    faqs: [
      { q: 'What is the photo and signature size for UPSSSC Assistant Deputy Controller 2027?', a: 'There is no separate photo or signature upload in the mains form under §3(ii) of the notice. Saved OTR images appear automatically and cannot be modified there. Use the current OTR instructions only if registering or correcting OTR.' },
      { q: 'When does the UPSSSC Assistant Deputy Controller form open?', a: 'The advertisement was issued 1 January 2027. The scheduled application period is 15 January to 5 February 2027; fee adjustment and permitted corrections close 11 February 2027.' },
      { q: 'Is a new PDF upload size prescribed?', a: 'The published application procedure asks for qualification and relevant certificate details but does not prescribe a new numeric PDF upload limit. Check the actual portal if a separate field appears.' },
      { q: 'यूपीएसएसएससी सहायक उपनियंत्रक में फोटो और सिग्नेचर का साइज कितना होना चाहिए?', a: 'विज्ञापन के बिंदु 3(ii) के अनुसार OTR में उपलब्ध फोटो और हस्ताक्षर अपने आप प्रदर्शित होंगे। मुख्य परीक्षा के आवेदन में उनको बदलना या नया अपलोड करना नहीं है।' },
    ],
    relatedSlugs: ['all-government-exams', 'image-compressor', 'signature-resizer'],
  },
  {
    "slug": "jkssb-junior-assistant-signature-resizer",
    "kind": "exam",
    "examId": "jkssb_junior_assistant",
    "primaryExamId": "jkssb_junior_assistant",
    "focusDocumentKey": "signature",
    "h1": "JKSSB Junior Assistant 2026–27 Signature Resizer & Live Photo Guide",
    "heroSpecPill": "Signature 10–20 KB • Each applicable PDF up to 200 KB • Live photo",
    "metaTitle": "JKSSB Junior Assistant Signature Resizer 10–20 KB & Live Photo Guide 2027 | ExamResizer",
    "metaDescription": "Resize JKSSB Junior Assistant and Junior Secretariat Assistant signatures to 10–20 KB; each applicable PDF up to 200 KB. Live photo instructions for 2026–27.",
    "source": {
      "label": "JKSSB official advertisement 13/2026 (24 Dec 2026), §17(f), p. 11",
      "href": "https://jkssb.nic.in/Pdf/ADVT_13OF2026_24122026.pdf#page=11",
      "checked": "1 January 2027"
    },
    "additionalSources": [
      {
        "label": "Copy of the issuer notice (pp. 2 and 11; issuer link unavailable at check)",
        "href": "https://jkssbadda.com/wp-content/uploads/2026/12/JKSSB-Junior-Assistant-Recruitment-Notification-2027.pdf#page=11"
      }
    ],
    "intro": "409 Junior Assistant and Junior Secretariat Assistant posts in 11 departments, notification dated 24 December 2026. Online applications 5 January–3 February 2027. जेकेएसएसबी जूनियर असिस्टेंट: हस्ताक्षर 10–20 KB, प्रत्येक लागू प्रमाणपत्र PDF 200 KB तक; लाइव फोटो आधिकारिक पोर्टल पर लें।",
    "usageSteps": [
      "Select the signature tool, upload a clear scan of your own signature and download it within 10–20 KB.",
      "Compress each applicable category and self-attested qualification or experience certificate to a separate PDF of at most 200 KB, or the smaller limit shown by the portal.",
      "Capture a live photo in the official application when it opens; a saved file does not replace the live photo.",
      "आवेदन 5 जनवरी–3 फरवरी 2027: सिग्नेचर और आवश्यक प्रमाणपत्र तैयार करें; लाइव फोटो फॉर्म पर लें।"
    ],
    "limitations": "The advertisement specifies the byte limits but does not prescribe fixed signature pixels or an image format. This tool exports JPG; confirm the actual upload fields when applications open. This resizer does not capture or submit an official live photo.",
    "rejectionReasons": [
      "Signature outside 10–20 KB or illegible after compressing.",
      "A certificate PDF exceeding its upload field cap, or an incorrect live photograph."
    ],
    "faqs": [
      {
        "q": "What signature size does JKSSB Junior Assistant require?",
        "a": "10–20 KB. The notice does not specify a format or fixed pixel dimensions; check the application slot."
      },
      {
        "q": "Can I upload an existing photograph instead of taking the live photograph?",
        "a": "Use the live photo process on the official form. A saved image is not a substitute."
      },
      {
        "q": "What is the JKSSB Junior Assistant document PDF size?",
        "a": "Each applicable category or self-attested qualification/experience certificate can be up to 200 KB in PDF format. Follow any smaller limit shown in the individual field."
      },
      {
        "q": "जेकेएसएसबी जूनियर असिस्टेंट सिग्नेचर और PDF का साइज क्या है?",
        "a": "सिग्नेचर 10–20 KB; हर लागू प्रमाणपत्र PDF अधिकतम 200 KB। लाइव फोटो आधिकारिक आवेदन में लें।"
      }
    ],
    "relatedSlugs": [
      "jkssb-si-signature-resizer",
      "jkssb-constable-signature-resizer",
      "signature-resizer",
      "compress-pdf-to-200kb",
      "all-government-exams"
    ]
  },
  {
    "slug": "npcil-maps-photo-signature-resizer",
    "kind": "exam",
    "examId": "npcil_maps",
    "primaryExamId": "npcil_maps",
    "focusDocumentKey": "photo",
    "h1": "NPCIL MAPS 2026–27 Photo & Signature Resizer",
    "heroSpecPill": "Photo up to 50 KB, min 125×165 px • Signature up to 20 KB, min 125×80 px • JPEG",
    "metaTitle": "NPCIL MAPS 2027 Photo 50 KB & Signature 20 KB Resizer | ExamResizer",
    "metaDescription": "Resize NPCIL MAPS photos to up to 50 KB (min 125×165 px) and signatures to up to 20 KB (min 125×80 px). JPEG, free browser-local tool.",
    "source": {
      "label": "NPCIL MAPS/HRM/2026/01 official advertisement, §13(d), p. 50",
      "href": "https://npcilcareers.co.in/MAPSSTSA20261222/documents/advt.pdf#page=50",
      "checked": "1 January 2027"
    },
    "additionalSources": [
      {
        "label": "Official advertisement p. 30 (68 posts and application dates)",
        "href": "https://npcilcareers.co.in/MAPSSTSA20261222/documents/advt.pdf#page=30"
      },
      {
        "label": "Official application portal",
        "href": "https://npcilcareers.co.in/MAPSSTSA20261222/candidate/Default.aspx"
      }
    ],
    "intro": "NPCIL Madras Atomic Power Station (MAPS), Kalpakkam: 68 Stipendiary Trainee, Scientific Assistant, Technician, Assistant Grade-I (F&A) and Nurse/A posts. Applications 29 December 2026 at 10:00 IST–18 January 2027 at 16:00 IST. एनपीसीआईएल फोटो 50 KB तक और सिग्नेचर 20 KB तक JPG/JPEG में तैयार करें।",
    "usageSteps": [
      "Upload a recent clear photo. Maximum JPEG size 50 KB and minimum dimensions 125×165 pixels (notice also lists 4.4×5.8 cm). The tool uses a 250×330 px target.",
      "Scan your own signature. Maximum JPEG size 20 KB and minimum dimensions 125×80 pixels (notice also lists 4.4×2.9 cm). The tool uses a 250×160 px target.",
      "Preview the image, check clarity and byte limits, then upload the resulting JPEG into the respective NPCIL form slot.",
      "फोटो कम से कम 125×165 px, सिग्नेचर कम से कम 125×80 px; आवेदन/शुल्क की अंतिम तारीख 18 जनवरी 2027, शाम 4 बजे।"
    ],
    "limitations": "The notice specifies minimum, not exact, pixel dimensions and maximum file sizes with no minimum byte size. Preset target dimensions are deliberately larger than the minimum. The notice does not state a DPI value. Recheck the current upload fields if they display additional constraints.",
    "rejectionReasons": [
      "Photo above 50 KB or below 125×165 px; signature above 20 KB or below 125×80 px.",
      "Wrong image format or blurred scan."
    ],
    "faqs": [
      {
        "q": "What photo size is required for NPCIL MAPS?",
        "a": "JPEG up to 50 KB and at least 125×165 pixels; the preset creates 250×330 px output."
      },
      {
        "q": "What signature size is required for NPCIL MAPS?",
        "a": "JPEG up to 20 KB and at least 125×80 pixels; the preset creates 250×160 px output."
      },
      {
        "q": "Is a minimum file size or exact DPI required?",
        "a": "Section 13(d) specifies no minimum byte size or numeric DPI. Follow any additional current upload field instructions."
      },
      {
        "q": "NPCIL MAPS फोटो और हस्ताक्षर कितने KB के होने चाहिए?",
        "a": "फोटो अधिकतम 50 KB और न्यूनतम 125×165 px, हस्ताक्षर अधिकतम 20 KB और न्यूनतम 125×80 px, दोनों JPEG।"
      }
    ],
    "relatedSlugs": [
      "compress-image-to-50kb",
      "compress-image-to-20kb",
      "signature-resizer",
      "all-government-exams"
    ]
  },
  {
    "slug": "dsssb-image-resizer",
    "kind": "exam",
    "examId": "dsssb",
    "primaryExamId": "dsssb",
    "focusDocumentKey": "postcard_photo",
    "h1": "DSSSB Photo & Signature Resizer | Check Your Current OARS Rules",
    "heroSpecPill": "Existing postcard, signature & thumb presets • Verify current upload fields",
    "metaTitle": "DSSSB Photo & Signature Resizer 2027 | Check OARS Upload Sizes | ExamResizer",
    "metaDescription": "Prepare DSSSB postcard photo, signature and thumb images with existing presets. Check official 07/2026 notice and live OARS fields; use adjustable resizing when sizes differ.",
    "source": {
      "label": "DSSSB official advertisement 07/2026, p. 35, photo clarity guidance",
      "href": "https://dsssb.delhi.gov.in/sites/default/files/DSSSB/circulars-orders/final_advt_07-2026_1.pdf#page=35",
      "checked": "1 January 2027"
    },
    "additionalSources": [
      {
        "label": "Official DSSSB FAQ: check OARS upload fields for exact size/format",
        "href": "https://dsssb.delhi.gov.in/faqs/692"
      },
      {
        "label": "Older OARS combined-exam instructions, p. 3 (historical, not current-cycle confirmation)",
        "href": "https://dsssb.delhi.gov.in/sites/default/files/DSSSB/circulars-orders/gen_inst_1.pdf#page=3"
      },
      {
        "label": "Official OARS portal",
        "href": "https://dsssbonline.nic.in/"
      }
    ],
    "toolNotice": "The defaults below are existing presets, NOT verified for advertisement 07/2026. The older official OARS guide lists a 110×140 px JPG signature up to 40 KB, unlike the existing 140×110 px, 1–20 KB preset. Verify the current upload instructions. If different, enter the actual dimensions and KB limit here:",
    "toolNoticeLink": {
      "label": "Adjustable image resizer",
      "href": "/tools/image-resizer"
    },
    "intro": "DSSSB advertisement 07/2026 (30 December 2026), 1,994 posts: applications scheduled from 7 January (12 noon) through 5 February 2027 (11:59 PM). The current notice requires a clear recent colour photograph, full face front view, eyes open, plain white or off-white background, and a legible signature. It does not establish exact image byte or pixel limits. DSSSB का नया आवेदन: फोटो और हस्ताक्षर का वास्तविक KB/पिक्सेल आकार OARS के अपलोड पेज पर जांचें।",
    "usageSteps": [
      "Open your current OARS form and note the requested file sizes, dimensions and format for each upload.",
      "Use the existing preset below only where it matches the live field. Existing postcard photo target: 50–300 KB, 480×672 px, 96 DPI; older OARS guide corroborates these values but is not current-cycle proof.",
      "Older OARS instructions show signature and both thumb images as JPG, 110×140 px and up to 40 KB. The existing signature preset differs (140×110 px, 1–20 KB). Use the adjustable image resizer with the actual field values if needed.",
      "फोटो हाल की, साफ और सफेद या ऑफ-व्हाइट पृष्ठभूमि पर रखें; हस्ताक्षर स्पष्ट हों। अलग-अलग फॉर्म की वर्तमान सीमा जांचें।"
    ],
    "limitations": "No numerical preset was changed because the exact current-cycle upload sizes and format are not confirmed. The older combined-exam OARS guide is historical and its signature rules conflict with the existing default. The official FAQ directs candidates to the actual photo/signature/thumb upload fields. Never assume a historical value applies to every DSSSB post.",
    "rejectionReasons": [
      "Blurred or illegible photograph/signature; photo without full face, open eyes or required background.",
      "Using an existing or historical preset when the current upload slot specifies another size, dimension or format."
    ],
    "faqs": [
      {
        "q": "What is the DSSSB photo size for the 07/2026 notification?",
        "a": "The notice specifies a clear recent colour photograph with full face, front view, open eyes and a white or off-white background. It does not establish numeric limits. The older OARS guide lists postcard JPEG 480×672 px (50–300 KB, 96 DPI); confirm the live slot."
      },
      {
        "q": "What is the current DSSSB signature size?",
        "a": "Not numerically confirmed for advertisement 07/2026. The older OARS guide lists JPG 110×140 px, max 40 KB, which differs from our existing preset of 140×110 px, 1–20 KB. Use the actual OARS field instructions and adjustable resizer if necessary."
      },
      {
        "q": "What are the thumb impression rules?",
        "a": "The older guide lists JPG 110×140 px, max 40 KB for left/right thumb. Current slot requirements must be checked separately."
      },
      {
        "q": "DSSSB फोटो और सिग्नेचर का सही आकार कैसे पता करें?",
        "a": "OARS फॉर्म में फोटो, सिग्नेचर और अंगूठे के अपलोड पेज पर वर्तमान KB, पिक्सेल और फॉर्मेट देखें। पुरानी गाइड के आकार को नया नियम न मानें।"
      }
    ],
    "relatedSlugs": [
      "image-compressor",
      "signature-resizer",
      "passport-size-photo-maker",
      "all-government-exams"
    ]
  },
  {
    "slug": "oicl-ao-photo-signature-resizer",
    "kind": "exam",
    "examId": "oicl_ao",
    "primaryExamId": "oicl_ao",
    "focusDocumentKey": "photo",
    "h1": "OICL AO 2026–27 Photo & Signature Resizer",
    "heroSpecPill": "Photo 20–50 KB • Signature 10–20 KB • Thumb 20–50 KB • Declaration 50–100 KB",
    "metaTitle": "OICL AO 2026–27 Photo & Signature Resizer | 10–50 KB",
    "metaDescription": "Photo 20–50 KB • Signature 10–20 KB • Thumb 20–50 KB • Declaration 50–100 KB. Prepare documents privately in your browser.",
    "source": {
      "label": "OICL AO official advertisement, 29 Dec 2026, §10C pp. 20–21",
      "href": "https://oicl-cms-media.s3.ap-south-1.amazonaws.com/ADVERTISEMENT_DR_AO_EXERCISE_2026_GENERALIST_and_SPECIALIST_fdadabfddd.pdf#page=20",
      "checked": "1 January 2027"
    },
    "additionalSources": [
      {
        "label": "Official IBPS application portal (registration/payment by 12 January)",
        "href": "https://ibpsreg.ibps.in/oiclaoapr26/"
      }
    ],
    "intro": "596 Administrative Officer (Generalist and Specialist) posts. Registration and application/payment window 29 December 2026–12 January 2027; 27 January is the printing deadline only. Prepare four scanned JPG/JPEG uploads AND take the separate live photo in the official application. ओआईसीएल एओ फोटो, सिग्नेचर, अंगूठा और घोषणा का सही साइज; अलग लाइव फोटो जरूरी है।",
    "usageSteps": [
      "Prepare the recent passport photograph, 20–50 KB, and your own signature, 10–20 KB.",
      "Prepare your left thumb impression and your own English handwritten declaration using the official text.",
      "Complete the separate live photo via the official webcam or mobile QR capture before submitting."
    ],
    "limitations": "Pixel dimensions are preferred, not mandatory. Notice advises scanning at 200 DPI or higher. The tool cannot create or replace the official live photo, verify identity, or guarantee acceptance; follow actual slot instructions.",
    "rejectionReasons": [
      "Missing the separate live photograph or confusing upload slots.",
      "Unreadable images, wrong size/format, or all-capital signature/declaration."
    ],
    "faqs": [
      {
        "q": "What is the OICL AO photo and signature size?",
        "a": "Photo JPG/JPEG 20–50 KB, preferred 200×230 px; signature 10–20 KB, preferred 140×60 px."
      },
      {
        "q": "Do I need both a scanned photo and a live photo?",
        "a": "Yes. Upload the scanned photo and capture a separate live photo during the official application."
      },
      {
        "q": "What are the thumb and declaration sizes?",
        "a": "Thumb 20–50 KB, preferred 240×240 px at 200 DPI; declaration 50–100 KB, preferred 800×400 px at 200 DPI."
      },
      {
        "q": "What should I do if the OICL AO declaration or thumb image is rejected?",
        "a": "Select the correct separate JPG/JPEG slot: thumb 20–50 KB, declaration 50–100 KB. The preferred sizes are 240×240 and 800×400 pixels at 200 DPI respectively. Use your own handwriting and thumb impression, check clarity, and do not convert the declaration to PDF."
      },
      {
        "q": "ओआईसीएल एओ फोटो और हस्ताक्षर का साइज क्या है?",
        "a": "फोटो 20–50 KB, हस्ताक्षर 10–20 KB, अंगूठा 20–50 KB, घोषणा 50–100 KB JPG/JPEG। अलग लाइव फोटो भी लें।"
      }
    ],
    "relatedSlugs": [
      "banking-exam-resizer",
      "uiic-assistant-photo-signature-resizer",
      "compress-image-to-50kb",
      "signature-resizer",
      "all-government-exams"
    ]
  },
  {
    "slug": "jkssb-constable-signature-resizer",
    "kind": "exam",
    "examId": "jkssb_constable",
    "primaryExamId": "jkssb_constable",
    "focusDocumentKey": "signature",
    "h1": "JKSSB Police Constable 2026–27 Signature Resizer & Live Photo Guide",
    "heroSpecPill": "Signature 10–20 KB • Each applicable PDF up to 200 KB • Live photo",
    "metaTitle": "JKSSB Police Constable 2026–27 Signature Resizer & Live Photo Guide | ExamResizer",
    "metaDescription": "Signature 10–20 KB • Each applicable PDF up to 200 KB • Live photo. Prepare documents privately in your browser.",
    "source": {
      "label": "JKSSB 15/2026 — Executive, 1,346 posts, 8 Feb–9 Mar 2027",
      "href": "https://jkssb.nic.in/Pdf/Advertisement_15OF2026_28122026.pdf",
      "checked": "31 December 2026"
    },
    "additionalSources": [
      {
        "label": "JKSSB 16/2026 — Armed/SDRF, 1,111 posts, 15 Feb–16 Mar 2027",
        "href": "https://jkssb.nic.in/Pdf/Advertisement_16OF2026_28122026.pdf"
      },
      {
        "label": "JKSSB 17/2026 — Telecommunication/Photographer, 187 posts, 30 Jan–28 Feb 2027",
        "href": "https://jkssb.nic.in/Pdf/Advertisement_17OF2026_28122026.pdf"
      }
    ],
    "intro": "Three separate JKSSB Constable recruitments announced 28 December 2026 total 2,644 posts. The scheduled application windows are different; select the advertisement that matches your form. जेकेएसएसबी पुलिस कांस्टेबल की तीन अलग भर्तियां: हस्ताक्षर 10–20 KB, प्रति लागू प्रमाणपत्र PDF 200 KB तक।",
    "usageSteps": [
      "Executive (15/2026), 1,346 posts: applications 8 February–9 March 2027. कार्यकारी: 8 फरवरी–9 मार्च।",
      "Armed/SDRF (16/2026), 1,111 posts: applications 15 February–16 March 2027. सशस्त्र/SDRF: 15 फरवरी–16 मार्च।",
      "Telecommunication/Photographer (17/2026), 187 posts: applications 30 January–28 February 2027. दूरसंचार/फोटोग्राफर: 30 जनवरी–28 फरवरी।",
      "Take the live photo on the official form; resize your signature and each applicable self-attested qualification, experience or category PDF separately."
    ],
    "limitations": "Section 16(f) of all three notices specifies these size limits but does not specify signature format or fixed pixels. JPG is tool output, not a verified mandatory format. Recheck actual form fields when the relevant application opens, including any smaller slot-specific PDF maximum. No uploaded photo replaces the official live capture.",
    "rejectionReasons": [
      "Using the wrong advertisement or application dates.",
      "Signature outside 10–20 KB, certificate PDF above the applicable cap, or submitting a static image instead of live capture."
    ],
    "faqs": [
      {
        "q": "What signature size does JKSSB Constable require?",
        "a": "10–20 KB in all three notices; check the actual portal format and dimensions."
      },
      {
        "q": "What are the JKSSB Constable application dates?",
        "a": "Executive: 8 February–9 March; Armed/SDRF: 15 February–16 March; Telecom/Photographer: 30 January–28 February 2027. Separate applications."
      },
      {
        "q": "What is the JKSSB Constable certificate PDF limit?",
        "a": "Up to 200 KB each for applicable documents; follow any smaller limit shown in the individual upload field."
      },
      {
        "q": "जेकेएसएसबी कांस्टेबल हस्ताक्षर और PDF का साइज क्या है?",
        "a": "हस्ताक्षर 10–20 KB, प्रत्येक लागू PDF अधिकतम 200 KB; लाइव फोटो आधिकारिक फॉर्म पर लें।"
      }
    ],
    "relatedSlugs": [
      "jkssb-si-signature-resizer",
      "signature-resizer",
      "compress-pdf-to-200kb",
      "all-government-exams"
    ]
  },
  {
    "slug": "uiic-assistant-photo-signature-resizer",
    "kind": "exam",
    "examId": "uiic_assistant",
    "primaryExamId": "uiic_assistant",
    "focusDocumentKey": "photo",
    "h1": "UIIC Assistant 2026–27 Photo & Signature Resizer",
    "heroSpecPill": "Photo 20–50 KB • Thumb 20–50 KB • Declaration 50–100 KB • Signature size: check portal",
    "metaTitle": "UIIC Assistant 2026–27 Photo & Signature Resizer | ExamResizer",
    "metaDescription": "Photo 20–50 KB • Thumb 20–50 KB • Declaration 50–100 KB • Signature size: check portal. Prepare documents privately in your browser for UIIC Assistant 2026–27.",
    "source": {
      "label": "UIIC Assistant official IBPS scanning and upload guide",
      "href": "https://ibpsreg.ibps.in/uiiclajul26/uploads/loadpdf.php?file=k7m5p+fQ15e9w9TWzcrP39WYoJS+pdGTpaeV6Kqlcg%3D%3D&t=1LHArOLA2di0yczXwNDa083LmNWypw%3D%3D",
      "checked": "30 December 2026"
    },
    "additionalSources": [
      {
        "label": "Official UIIC Assistant application portal",
        "href": "https://ibpsreg.ibps.in/uiiclajul26/"
      }
    ],
    "intro": "Application window 26 December 2026–14 January 2027. Prepare the scanned photograph, thumb impression and handwritten declaration, then complete the separate live photo. यूआईआईसी असिस्टेंट फोटो, हस्ताक्षर, अंगूठा और घोषणा के लिए गाइड।",
    "usageSteps": [
      "Crop the photo and thumb impression to the preferred dimensions.",
      "Write and scan the declaration yourself.",
      "Check the actual signature upload field and use the adjustable Image Resizer for its size."
    ],
    "limitations": "The current official scanning guide omits numerical signature requirements. No guessed signature KB or pixel preset is applied. Preferred image dimensions are not mandatory. The live photo must be taken in the application.",
    "rejectionReasons": [
      "Unreadable signature, capital-letter signature or declaration, incorrect file size.",
      "Missing separate live photo."
    ],
    "faqs": [
      {
        "q": "What size is the UIIC Assistant photo?",
        "a": "JPEG 20–50 KB, preferably 200×230 px. A separate live photo is also required."
      },
      {
        "q": "What is the UIIC Assistant signature size?",
        "a": "The current official guide does not specify a numerical limit; check the active form. Use the Image Resizer with the confirmed limit."
      },
      {
        "q": "UIIC असिस्टेंट अंगूठा और घोषणा का साइज क्या है?",
        "a": "अंगूठा JPEG 20–50 KB और घोषणा 50–100 KB; हस्ताक्षर का साइज पोर्टल से जांचें।"
      }
    ],
    "relatedSlugs": [
      "banking-exam-resizer",
      "all-government-exams",
      "image-compressor"
    ]
  },
  {
    "slug": "madras-high-court-photo-signature-resizer",
    "kind": "exam",
    "examId": "madras_high_court",
    "primaryExamId": "madras_high_court",
    "focusDocumentKey": "photo",
    "h1": "Madras High Court 2026–27 Photo & Signature Resizer",
    "heroSpecPill": "Photo 20–50 KB (200×230) • Signature <20 KB (140×60) • Grayscale PDF <200 KB",
    "metaTitle": "Madras High Court 2026–27 Photo & Signature Resizer | ExamResizer",
    "metaDescription": "Photo 20–50 KB (200×230) • Signature <20 KB (140×60) • Grayscale PDF <200 KB. Prepare documents privately in your browser for Madras High Court Recruitment 2026–27.",
    "source": {
      "label": "Madras High Court notification 212/2026 (issuer)",
      "href": "https://www.mhc.tn.gov.in/recruitment/docs/NOTIFICATION%20for%20Junior%20Transcriptor%2C%20Bearer%2C%20Transport%20Assistant%20-2026.pdf",
      "checked": "30 December 2026"
    },
    "additionalSources": [
      {
        "label": "Madras High Court Common Instructions, pp. 6–8 (mirrored issuer document)",
        "href": "https://assets.verandarace.com/Blog/Madras-High-Court-Recruitment-2026-Common-Instructions-Veranda-RACE.pdf#page=6"
      }
    ],
    "intro": "143 vacancies including Junior Transcriptor/Typist and other posts; application closes 27 January 2027. Photo and signature are fixed-size JPGs. मद्रास हाई कोर्ट फोटो 20–50 KB, हस्ताक्षर 20 KB से कम और ग्रेस्केल PDF 200 KB से कम।",
    "usageSteps": [
      "Use a professionally taken recent photograph.",
      "Crop the signature to 140×60 px.",
      "Prepare each requested document separately as a readable grayscale PDF."
    ],
    "limitations": "The Common Instructions were checked via the mirrored issuer PDF (pages 6–8); the issuer direct PDF was unavailable. Strict below-limit requirements are implemented with conservative 19 KB and 199 KB caps. Grayscale PDF pages are rasterised; check legibility. The official application recommends a desktop/laptop.",
    "rejectionReasons": [
      "Selfie, old photo or incorrect exact pixel dimensions.",
      "Signature at or above 20 KB; colour PDF or PDF at or above 200 KB."
    ],
    "faqs": [
      {
        "q": "What are the Madras High Court photo and signature dimensions?",
        "a": "Photo 200×230 px, JPG 20–50 KB; signature 140×60 px, JPG below 20 KB."
      },
      {
        "q": "Can I submit a colour certificate PDF?",
        "a": "The common instructions require grayscale PDF below 200 KB per applicable document. This tool converts to grayscale and compresses."
      },
      {
        "q": "मद्रास हाई कोर्ट हस्ताक्षर का साइज कितना है?",
        "a": "140×60 px JPG, 20 KB से कम। PDF ग्रेस्केल और 200 KB से कम।"
      }
    ],
    "relatedSlugs": [
      "all-government-exams",
      "signature-resizer",
      "compress-pdf-to-200kb"
    ]
  },
  {
    "slug": "jkssb-si-signature-resizer",
    "kind": "exam",
    "examId": "jkssb_si",
    "primaryExamId": "jkssb_si",
    "focusDocumentKey": "signature",
    "h1": "JKSSB SI 2026–27 Signature Resizer & Live Photo Guide",
    "heroSpecPill": "Signature 10–20 KB • Applicable PDFs up to 200 KB • Live photo",
    "metaTitle": "JKSSB SI 2026–27 Signature Resizer & Live Photo Guide | ExamResizer",
    "metaDescription": "Signature 10–20 KB • Applicable PDFs up to 200 KB • Live photo. Prepare documents privately in your browser for JKSSB Sub-Inspector / SI Telecom 2026–27.",
    "source": {
      "label": "JKSSB advertisement 14/2026, section 16(f), page 10",
      "href": "https://jkssb.nic.in/Pdf/Advertisement_Notification_14OF2026_26122026.pdf",
      "checked": "30 December 2026"
    },
    "intro": "274 Sub-Inspector / SI Telecom vacancies; scheduled applications 22 January–20 February 2027. The notice requires a live photograph, not an uploaded photo. जेकेएसएसबी एसआई हस्ताक्षर 10–20 KB और लागू प्रमाणपत्र PDF 200 KB तक।",
    "usageSteps": [
      "Take your live photo in the official form.",
      "Resize your signature to 10–20 KB.",
      "Prepare each requested self-attested qualification, experience or category certificate separately."
    ],
    "limitations": "No signature pixel dimensions or format are stated in the notice. JPG is the tool output, not a verified mandatory format. Check specific upload fields when the portal opens, including any smaller PDF limits.",
    "rejectionReasons": [
      "Attempting to substitute an uploaded photo for live capture.",
      "Signature outside 10–20 KB or certificate PDF above the applicable limit."
    ],
    "faqs": [
      {
        "q": "What is the JKSSB SI signature size?",
        "a": "10–20 KB per advertisement 14/2026; check exact format and dimensions on the live portal."
      },
      {
        "q": "Does JKSSB SI require an uploaded photo?",
        "a": "No saved photo replaces the live photo capture required by the notice."
      },
      {
        "q": "जेकेएसएसबी SI सिग्नेचर और PDF साइज?",
        "a": "हस्ताक्षर 10–20 KB, लागू प्रमाणपत्र PDF अधिकतम 200 KB; पोर्टल की विशेष सीमा जांचें।"
      }
    ],
    "relatedSlugs": [
      "all-government-exams",
      "signature-resizer",
      "compress-pdf-to-200kb"
    ]
  },
  {
    "slug": "crpf-paramedical-photo-signature-resizer",
    "kind": "exam",
    "examId": "crpf_paramedical",
    "primaryExamId": "crpf_paramedical",
    "focusDocumentKey": "photo",
    "h1": "CRPF Paramedical Staff 2027 Photo & Signature Resizer",
    "heroSpecPill": "Photo 50–100 KB with capture date • Signature 50–100 KB • Certificates 100–500 KB",
    "metaTitle": "CRPF Paramedical Staff 2027 Photo & Signature Resizer | ExamResizer",
    "metaDescription": "CRPF Paramedical Staff 2027: Photo 50–100 KB with capture date • Signature 50–100 KB • Certificates 100–500 KB. Resize documents privately in your browser using the official requirements.",
    "source": {
      "label": "CRPF Paramedical Staff recruitment notice 340122026-630, item 11 and Annexure I",
      "href": "https://rect.crpf.gov.in/Upload/Recruitment/NOTICE_FOR_RECRUITMENT_OF_PARA_MEDICAL_STAFF_IN_CRPF_340122026-630.pdf",
      "checked": "29 December 2026"
    },
    "intro": "502 vacancies; published application dates 1–30 January 2027. Use the cycle-specific date-stamped photograph rather than the generic CRPF preset. फोटो और हस्ताक्षर 50–100 KB, और लागू प्रमाणपत्र 100–500 KB।",
    "usageSteps": [
      "Use a recent original photo; enter its actual capture date (not today’s date unless taken today).",
      "Keep the date and face clearly visible in the downloaded 35×45 mm photo.",
      "Prepare your own signature and applicable certificate files separately."
    ],
    "limitations": "350×450 px at 254 DPI represents 35×45 mm; the notice specifies physical size rather than fixed pixels. Recheck the actual date and legibility before uploading. The tool cannot establish when a photo was taken.",
    "rejectionReasons": [
      "Missing or false capture date, expired photo, hidden face or obscured date.",
      "Wrong format or files outside the specified range."
    ],
    "faqs": [
      {
        "q": "What size is the CRPF Paramedical photo and signature?",
        "a": "Both JPG/JPEG 50–100 KB. Photo 35×45 mm with actual capture date."
      },
      {
        "q": "What if the photo already shows its date?",
        "a": "Enter the genuine capture date, choose to preserve the existing printed date and ensure cropping does not hide it."
      },
      {
        "q": "CRPF पैरामेडिकल फोटो और सिग्नेचर का साइज क्या है?",
        "a": "फोटो 35×45 mm, 50–100 KB और वास्तविक तारीख स्पष्ट हो। हस्ताक्षर 50–100 KB JPG/JPEG; प्रमाणपत्र 100–500 KB।"
      }
    ],
    "relatedSlugs": [
      "crpf-image-resizer",
      "all-government-exams",
      "eastern-railway-apprentice-photo-signature-resizer"
    ]
  },
  {
    "slug": "eastern-railway-apprentice-photo-signature-resizer",
    "kind": "exam",
    "examId": "eastern_railway_apprentice",
    "primaryExamId": "eastern_railway_apprentice",
    "focusDocumentKey": "photo",
    "h1": "Eastern Railway Act Apprentice 2026–27 Photo & Signature Resizer",
    "heroSpecPill": "Photo 20–50 KB • Signature & left thumb 10–40 KB • PDF 100–300 KB",
    "metaTitle": "Eastern Railway Act Apprentice 2026–27 Photo & Signature Resizer | ExamResizer",
    "metaDescription": "Eastern Railway Act Apprentice 2026–27: Photo 20–50 KB • Signature & left thumb 10–40 KB • PDF 100–300 KB. Resize documents privately in your browser using the official requirements.",
    "source": {
      "label": "Eastern Railway Act Apprentice 2026–27 official upload guidelines",
      "href": "https://rrcrecruit.co.in/ActAprt2627Lv01/guidelines.aspx",
      "checked": "29 December 2026"
    },
    "intro": "Applications 22 December 2026 (10:00) to 21 January 2027 (18:00), as published. Prepare each upload separately. रेलवे अप्रेंटिस फोटो, हस्ताक्षर, बाएं अंगूठे का निशान और दस्तावेजों की PDF अलग तैयार करें।",
    "usageSteps": [
      "Crop a recent square photograph to approximately 138×138 px at 100 DPI.",
      "Crop just the signature and thumb impression, each at 100 DPI.",
      "Create separate PDFs for documents requested by the official form."
    ],
    "limitations": "Only the photo has a published physical dimension; signature and thumb dimensions shown are suggested crop sizes.",
    "additionalSources": [{"label": "Eastern Railway official recruitment notification", "href": "https://rrcer.org/Notification%20of%20Act%20Apprentices%202026-27_Final.pdf"}],
    "rejectionReasons": [
      "Wrong thumb, blurred signature or mixed up upload slots.",
      "Incorrect photo shape, DPI or KB range."
    ],
    "faqs": [
      {
        "q": "What size is the Eastern Railway Apprentice photo?",
        "a": "3.5×3.5 cm, 100 DPI, JPG/JPEG 20–50 KB (about 138×138 px)."
      },
      {
        "q": "What size are the signature, thumb and PDF?",
        "a": "Signature and left thumb each 10–40 KB JPEG at 100 DPI; requested PDFs 100–300 KB."
      },
      {
        "q": "ईस्टर्न रेलवे अप्रेंटिस फोटो और हस्ताक्षर का साइज?",
        "a": "फोटो 20–50 KB, हस्ताक्षर और बाएं अंगूठे का निशान 10–40 KB, 100 DPI; PDF 100–300 KB।"
      }
    ],
    "relatedSlugs": [
      "rrb-ntpc-image-resizer",
      "rrb-group-d-photo-signature-resizer",
      "all-government-exams"
    ]
  },
  {
    "slug": "tgpsc-technical-photo-signature-resizer",
    "kind": "exam",
    "examId": "tgpsc_technical",
    "primaryExamId": "tgpsc_technical",
    "focusDocumentKey": "photo",
    "h1": "TGPSC Technical Recruitment 2026 Photo & Signature Resizer",
    "heroSpecPill": "Photo 100–200 KB • Signature 20–30 KB • Separate live photo guide",
    "metaTitle": "TGPSC Technical Recruitment 2026 Photo & Signature Resizer | ExamResizer",
    "metaDescription": "TGPSC Technical Recruitment 2026: Photo 100–200 KB • Signature 20–30 KB • Separate live photo guide. Resize documents privately in your browser using the official requirements.",
    "source": {
      "label": "TGPSC notification 08/G/MS/2026, §7.1 Step II and Annexure VI p.45",
      "href": "https://websitenew.tgpsc.gov.in/preview/UFJFU1NOT1RFL05PVElGTi0wOEdNUzIwMjYtMjExMjIwMjYyMDI2MTIyMTIwMDEzOS5wZGZhY2Nlc3N0aW1lPTIwMjctMDYtMzA=r95v17a0y2d8i13v",
      "checked": "29 December 2026"
    },
    "intro": "235 technical posts; published window 23 December 2026 to 20 January 2027, 17:00. TGPSC OTR and live photo must be completed in the official portal. फोटो और हस्ताक्षर तैयार करने के बाद अलग लाइव फोटो आधिकारिक फॉर्म में दें।",
    "usageSteps": [
      "Upload a recent photo and your own signature to their separate local slots.",
      "Download JPGs in the indicated size range.",
      "Use the official application for OTR and separate live capture."
    ],
    "limitations": "No fixed pixel sizes or certificate PDF size verified. Suggested crop sizes are not official requirements. Follow the portal for all other documents.",
    "rejectionReasons": [
      "Treating the prepared photograph as a substitute for the separate live photograph.",
      "Uploading files outside the official KB range."
    ],
    "faqs": [
      {
        "q": "What are the TGPSC Technical photo and signature sizes?",
        "a": "Photo 100–200 KB and signature 20–30 KB, JPG/PNG; this tool outputs JPG."
      },
      {
        "q": "Is live photo required?",
        "a": "Yes, the application specifies separate live capture in Step II."
      },
      {
        "q": "टीजीपीएससी टेक्निकल फोटो और हस्ताक्षर का साइज?",
        "a": "फोटो 100–200 KB, हस्ताक्षर 20–30 KB; अलग लाइव फोटो आधिकारिक फॉर्म में लें।"
      }
    ],
    "relatedSlugs": [
      "all-government-exams",
      "kea-agriculture-photo-signature-resizer"
    ]
  },
  {
    "slug": "kea-agriculture-photo-signature-resizer",
    "kind": "exam",
    "examId": "kea_agriculture",
    "primaryExamId": "kea_agriculture",
    "focusDocumentKey": "photo",
    "h1": "KEA Agriculture Officer / Assistant Agriculture Officer 2026 Photo & Signature Resizer",
    "heroSpecPill": "Photo 50–200 KB • Signature 50–70 KB",
    "metaTitle": "KEA Agriculture Officer / Assistant Agriculture Officer 2026 Photo & Signature Resizer | ExamResizer",
    "metaDescription": "KEA Agriculture Officer / Assistant Agriculture Officer 2026: Photo 50–200 KB • Signature 50–70 KB. Resize documents privately in your browser using the official requirements.",
    "source": {
      "label": "KEA Agriculture Officer / Assistant Agriculture Officer RPC notice, p.13 (§§22–23)",
      "href": "https://cetonline.karnataka.gov.in/keawebentry456/agrirpc2026/RPCNotificatioAOAAO17122026kannada.pdf#page=13",
      "checked": "29 December 2026"
    },
    "intro": "Common upload rules for RPC (1,082 posts) and Kalyana Karnataka (304 posts). Published application closes 31 December 2026; fee deadline 1 January 2027. Check the active portal for any extension. फोटो JPEG 50–200 KB, हस्ताक्षर JPEG 50–70 KB।",
    "usageSteps": [
      "Prepare a recent white-background JPEG photograph and your own black-ink signature on white paper.",
      "Download each file separately and verify its clarity."
    ],
    "limitations": "No fixed pixels verified; shown pixel sizes are suggestions. The application status is based on the published dates, not a guarantee of current availability.",
    "additionalSources": [{"label": "KEA Kalyana Karnataka official notice, p.13", "href": "https://cetonline.karnataka.gov.in/keawebentry456/agrikk2026/KKNotificatioAOAAO17122026kannada.pdf#page=13"}],
    "rejectionReasons": [
      "Wrong file format, unclear photograph or signature outside KB range."
    ],
    "faqs": [
      {
        "q": "What are the KEA Agriculture upload sizes?",
        "a": "Photo JPEG 50–200 KB; signature JPEG 50–70 KB. Same checked limits for RPC and KK."
      },
      {
        "q": "KEA कृषि अधिकारी फोटो और हस्ताक्षर का साइज़ क्या है?",
        "a": "फोटो 50–200 KB JPEG, हस्ताक्षर 50–70 KB JPEG। सफेद पृष्ठभूमि और काली स्याही का हस्ताक्षर रखें।"
      }
    ],
    "relatedSlugs": [
      "all-government-exams",
      "tgpsc-technical-photo-signature-resizer"
    ]
  },
  {
    "slug": "nabard-grade-a-photo-signature-resizer",
    "kind": "exam",
    "examId": "nabard_grade_a",
    "primaryExamId": "nabard_grade_a",
    "focusDocumentKey": "photo",
    "h1": "NABARD Grade A 2026 Photo & Signature Resizer",
    "heroSpecPill": "Photo 20–50 KB • Signature 10–20 KB • Thumb 20–50 KB • Declaration 50–100 KB • Live photo guide",
    "metaTitle": "NABARD Grade A 2026 Photo & Signature Resizer | ExamResizer",
    "metaDescription": "Resize NABARD Grade A 2026 photo 20–50 KB, signature 10–20 KB, thumb 20–50 KB and handwritten declaration 50–100 KB JPG. Separate live photo guide.",
    "source": {
      "label": "NABARD Assistant Manager Grade A (RDBS / Rajbhasha / Protocol and Security) official scanning & upload guidelines (pp. 1–2)",
      "href": "https://ibpsreg.ibps.in/nabrdamdec26/uploads/loadpdf.php?file=k7m5p+fQ15e2u83lxcrSzs7JnJt9sc%2FKYaao1bWrpok%3D&t=1LHArOLA2di0yczXwNDa083LmNWypw%3D%3D#page=1",
      "checked": "24 December 2026"
    },
    "intro": "NABARD Assistant Manager Grade A (RDBS / Rajbhasha / Protocol and Security): the published application window is 23 December 2026 to 11 January 2027; verify the active form for any change. Use the Grade A notice for your chosen discipline and its declaration; this is not a generic IBPS PO or Clerk form. This private browser tool prepares the four scanned JPG files separately. फोटो, हस्ताक्षर, अंगूठे का निशान और घोषणा-पत्र अलग-अलग तैयार करें।",
    "usageSteps": [
      "Prepare your recent scanned photograph (20–50 KB) and own black-ink signature (10–20 KB) in their separate JPG slots.",
      "Resize your left thumb impression to 20–50 KB and your own recruitment-specific handwritten declaration to 50–100 KB.",
      "Capture the separate live photo in the official form using its webcam or mobile QR option."
    ],
    "limitations": "The listed pixels are preferred, not mandatory exact pixel values; the source directs a minimum 200 DPI scan. Use the actual declaration text and document list for your selected recruitment. This tool does not submit an application or capture the official live photo.",
    "rejectionReasons": [
      "Confusing the existing scanned photograph with the separately captured live photo.",
      "Uploading blurred or swapped document images or files outside the correct size range.",
      "Using somebody else’s signature/thumb impression or writing the declaration entirely in capitals."
    ],
    "faqs": [
      {
        "q": "What are the NABARD Grade A 2026 photo and signature sizes?",
        "a": "JPG/JPEG photo 20–50 KB (200×230 preferred), signature 10–20 KB (140×60 preferred). Capture another live photograph in the official form."
      },
      {
        "q": "What are the NABARD Grade A 2026 thumb impression and declaration limits?",
        "a": "Left thumb JPG/JPEG 20–50 KB, preferred 240×240 px at 200 DPI. Handwritten declaration JPG/JPEG 50–100 KB, preferred 800×400 px at 200 DPI."
      },
      {
        "q": "Is there an additional PDF upload?",
        "a": "This checked scanning preset covers the four images and live photo. Check your selected recruitment notice for any other document requirements."
      },
      {
        "q": "NABARD Grade A 2026 में फोटो और हस्ताक्षर का आकार क्या है?",
        "a": "फोटो 20–50 KB, हस्ताक्षर 10–20 KB, अंगूठे का निशान 20–50 KB और घोषणा-पत्र 50–100 KB JPG/JPEG। लाइव फोटो आधिकारिक फॉर्म में लें।"
      }
    ],
    "relatedSlugs": [
      "banking-exam-resizer",
      "all-government-exams",
      "barc-photo-signature-resizer"
    ]
  },
  {
    "slug": "national-seeds-corporation-photo-signature-resizer",
    "kind": "exam",
    "examId": "nscl_recruitment",
    "primaryExamId": "nscl_recruitment",
    "focusDocumentKey": "photo",
    "h1": "National Seeds Corporation 2026 Photo & Signature Resizer",
    "heroSpecPill": "Photo 20–50 KB • Signature 10–20 KB • Thumb 20–50 KB • Declaration 50–100 KB • Live photo guide • PDF ≤500 KB",
    "metaTitle": "National Seeds Corporation 2026 Photo & Signature Resizer | ExamResizer",
    "metaDescription": "Resize National Seeds Corporation 2026 photo 20–50 KB, signature 10–20 KB, thumb 20–50 KB and handwritten declaration 50–100 KB JPG. Separate live photo guide.",
    "source": {
      "label": "NSC various posts, advertisement RECTT/2/NSC/2026 official scanning & upload guidelines (pp. 1–2)",
      "href": "https://ibpsreg.ibps.in/nseclnove26/uploads/loadpdf.php?file=k7m5p+fQ15e2zdDWzdfU4M6YoJS+pdGTpaeV6Kqlcg%3D%3D&t=1LHArOLA2di0yczXwNDa083LmNWypw%3D%3D#page=1",
      "checked": "24 December 2026"
    },
    "intro": "NSC various posts, advertisement RECTT/2/NSC/2026: the published application window is 9 December 2026 to 8 January 2027; verify the active form for any change. Prepare the post-specific certificates together within each requested tab; do not combine every category of document into a single upload. This private browser tool prepares the four scanned JPG files separately. फोटो, हस्ताक्षर, अंगूठे का निशान और घोषणा-पत्र अलग-अलग तैयार करें।",
    "usageSteps": [
      "Prepare your recent scanned photograph (20–50 KB) and own black-ink signature (10–20 KB) in their separate JPG slots.",
      "Resize your left thumb impression to 20–50 KB and your own recruitment-specific handwritten declaration to 50–100 KB.",
      "Capture the separate live photo in the official form using its webcam or mobile QR option.",
      "Compress the applicable supporting documents to readable PDFs of at most 500 KB per tab."
    ],
    "limitations": "The listed pixels are preferred, not mandatory exact pixel values; the source directs a minimum 200 DPI scan. Use the actual declaration text and document list for your selected recruitment. This tool does not submit an application or capture the official live photo.",
    "rejectionReasons": [
      "Confusing the existing scanned photograph with the separately captured live photo.",
      "Uploading blurred or swapped document images or files outside the correct size range.",
      "Using somebody else’s signature/thumb impression or writing the declaration entirely in capitals."
    ],
    "faqs": [
      {
        "q": "What are the National Seeds Corporation 2026 photo and signature sizes?",
        "a": "JPG/JPEG photo 20–50 KB (200×230 preferred), signature 10–20 KB (140×60 preferred). Capture another live photograph in the official form."
      },
      {
        "q": "What are the National Seeds Corporation 2026 thumb impression and declaration limits?",
        "a": "Left thumb JPG/JPEG 20–50 KB, preferred 240×240 px at 200 DPI. Handwritten declaration JPG/JPEG 50–100 KB, preferred 800×400 px at 200 DPI."
      },
      {
        "q": "Is there an additional PDF upload?",
        "a": "For applicable documents, prepare one readable PDF per requested upload tab, max 500 KB each."
      },
      {
        "q": "National Seeds Corporation 2026 में फोटो और हस्ताक्षर का आकार क्या है?",
        "a": "फोटो 20–50 KB, हस्ताक्षर 10–20 KB, अंगूठे का निशान 20–50 KB और घोषणा-पत्र 50–100 KB JPG/JPEG। लाइव फोटो आधिकारिक फॉर्म में लें।"
      }
    ],
    "relatedSlugs": [
      "banking-exam-resizer",
      "all-government-exams",
      "barc-photo-signature-resizer"
    ]
  },
  {
    "slug": "bank-of-maharashtra-photo-signature-resizer",
    "kind": "exam",
    "examId": "bank_of_maharashtra_go",
    "primaryExamId": "bank_of_maharashtra_go",
    "focusDocumentKey": "photo",
    "h1": "Bank of Maharashtra Generalist Officer 2026–27 Photo & Signature Resizer",
    "heroSpecPill": "Photo 20–50 KB • Signature 10–20 KB • Thumb 20–50 KB • Declaration 50–100 KB • Live photo guide",
    "metaTitle": "Bank of Maharashtra Generalist Officer 2026–27 Photo & Signature Resizer | ExamResizer",
    "metaDescription": "Resize Bank of Maharashtra Generalist Officer 2026–27 photo 20–50 KB, signature 10–20 KB, thumb 20–50 KB and handwritten declaration 50–100 KB JPG. Separate live photo guide.",
    "source": {
      "label": "Bank of Maharashtra Generalist Officer Scale II, Project 2026–27 official scanning & upload guidelines (pp. 1–2)",
      "href": "https://ibpsreg.ibps.in/bomgeooct26/uploads/loadpdf.php?file=k7m5p+fQ15eqydjaxtjUzd2YoJS+pdGTpaeV6Kqlcg%3D%3D&t=1LHArOLA2di0yczXwNDa083LmNWypw%3D%3D#page=1",
      "checked": "24 December 2026"
    },
    "intro": "Bank of Maharashtra Generalist Officer Scale II, Project 2026–27: the published application window is 16 to 31 December 2026; verify the active form for any change. Use the Generalist Officer Scale II application, not an unrelated PO, Clerk or Specialist Officer recruitment. This private browser tool prepares the four scanned JPG files separately. फोटो, हस्ताक्षर, अंगूठे का निशान और घोषणा-पत्र अलग-अलग तैयार करें।",
    "usageSteps": [
      "Prepare your recent scanned photograph (20–50 KB) and own black-ink signature (10–20 KB) in their separate JPG slots.",
      "Resize your left thumb impression to 20–50 KB and your own recruitment-specific handwritten declaration to 50–100 KB.",
      "Capture the separate live photo in the official form using its webcam or mobile QR option."
    ],
    "limitations": "The listed pixels are preferred, not mandatory exact pixel values; the source directs a minimum 200 DPI scan. Use the actual declaration text and document list for your selected recruitment. This tool does not submit an application or capture the official live photo.",
    "rejectionReasons": [
      "Confusing the existing scanned photograph with the separately captured live photo.",
      "Uploading blurred or swapped document images or files outside the correct size range.",
      "Using somebody else’s signature/thumb impression or writing the declaration entirely in capitals."
    ],
    "faqs": [
      {
        "q": "What are the Bank of Maharashtra Generalist Officer 2026–27 photo and signature sizes?",
        "a": "JPG/JPEG photo 20–50 KB (200×230 preferred), signature 10–20 KB (140×60 preferred). Capture another live photograph in the official form."
      },
      {
        "q": "What are the Bank of Maharashtra Generalist Officer 2026–27 thumb impression and declaration limits?",
        "a": "Left thumb JPG/JPEG 20–50 KB, preferred 240×240 px at 200 DPI. Handwritten declaration JPG/JPEG 50–100 KB, preferred 800×400 px at 200 DPI."
      },
      {
        "q": "Is there an additional PDF upload?",
        "a": "This checked scanning preset covers the four images and live photo. Check your selected recruitment notice for any other document requirements."
      },
      {
        "q": "Bank of Maharashtra Generalist Officer 2026–27 में फोटो और हस्ताक्षर का आकार क्या है?",
        "a": "फोटो 20–50 KB, हस्ताक्षर 10–20 KB, अंगूठे का निशान 20–50 KB और घोषणा-पत्र 50–100 KB JPG/JPEG। लाइव फोटो आधिकारिक फॉर्म में लें।"
      }
    ],
    "relatedSlugs": [
      "banking-exam-resizer",
      "all-government-exams",
      "barc-photo-signature-resizer"
    ]
  },
  {
    "slug": "rcf-photo-signature-resizer",
    "kind": "exam",
    "examId": "rcf_recruitment",
    "primaryExamId": "rcf_recruitment",
    "focusDocumentKey": "photo",
    "h1": "RCF Recruitment 2026–27 Photo & Signature Resizer",
    "heroSpecPill": "Photo 20–50 KB • Signature 10–20 KB • Thumb 20–50 KB • Declaration 50–100 KB • Live photo guide • PDF ≤500 KB",
    "metaTitle": "RCF Recruitment 2026–27 Photo & Signature Resizer | ExamResizer",
    "metaDescription": "Resize RCF Recruitment 2026–27 photo 20–50 KB, signature 10–20 KB, thumb 20–50 KB and handwritten declaration 50–100 KB JPG. Separate live photo guide.",
    "source": {
      "label": "RCF Operator (Chemical) Trainee and Various Posts official scanning & upload guidelines (pp. 1–2)",
      "href": "https://ibpsreg.ibps.in/rcflocedec26/uploads/loadpdf.php?file=k7m5p+fQ15e6vdHf0MzKzs7JnJt9sc%2FKYaao1bWrpok%3D&t=1LHArOLA2di0yczXwNDa083LmNWypw%3D%3D#page=1",
      "checked": "24 December 2026"
    },
    "intro": "RCF Operator (Chemical) Trainee and Various Posts: the published application window is Operator: 23 December 2026 to 6 January 2027, 5 PM IST; Various Posts: 19 December 2026 to 2 January 2027, 5 PM IST; verify the active form for any change. The two recruitment portals use the same verified image rules. Prepare the declaration and educational/experience files for the specific post. This private browser tool prepares the four scanned JPG files separately. फोटो, हस्ताक्षर, अंगूठे का निशान और घोषणा-पत्र अलग-अलग तैयार करें।",
    "usageSteps": [
      "Prepare your recent scanned photograph (20–50 KB) and own black-ink signature (10–20 KB) in their separate JPG slots.",
      "Resize your left thumb impression to 20–50 KB and your own recruitment-specific handwritten declaration to 50–100 KB.",
      "Capture the separate live photo in the official form using its webcam or mobile QR option.",
      "Compress the applicable supporting documents to readable PDFs of at most 500 KB per tab."
    ],
    "limitations": "The listed pixels are preferred, not mandatory exact pixel values; the source directs a minimum 200 DPI scan. Use the actual declaration text and document list for your selected recruitment. This tool does not submit an application or capture the official live photo. The second recruitment has its own application and scanning guidelines: https://ibpsreg.ibps.in/rcflvapdec26/.",
    "rejectionReasons": [
      "Confusing the existing scanned photograph with the separately captured live photo.",
      "Uploading blurred or swapped document images or files outside the correct size range.",
      "Using somebody else’s signature/thumb impression or writing the declaration entirely in capitals."
    ],
    "faqs": [
      {
        "q": "What are the RCF Recruitment 2026–27 photo and signature sizes?",
        "a": "JPG/JPEG photo 20–50 KB (200×230 preferred), signature 10–20 KB (140×60 preferred). Capture another live photograph in the official form."
      },
      {
        "q": "What are the RCF Recruitment 2026–27 thumb impression and declaration limits?",
        "a": "Left thumb JPG/JPEG 20–50 KB, preferred 240×240 px at 200 DPI. Handwritten declaration JPG/JPEG 50–100 KB, preferred 800×400 px at 200 DPI."
      },
      {
        "q": "Is there an additional PDF upload?",
        "a": "For applicable documents, prepare one readable PDF per requested upload tab, max 500 KB each."
      },
      {
        "q": "RCF Recruitment 2026–27 में फोटो और हस्ताक्षर का आकार क्या है?",
        "a": "फोटो 20–50 KB, हस्ताक्षर 10–20 KB, अंगूठे का निशान 20–50 KB और घोषणा-पत्र 50–100 KB JPG/JPEG। लाइव फोटो आधिकारिक फॉर्म में लें।"
      }
    ],
    "relatedSlugs": [
      "banking-exam-resizer",
      "all-government-exams",
      "barc-photo-signature-resizer"
    ]
  },
  {
    "slug": "ippb-photo-signature-resizer",
    "kind": "exam",
    "examId": "ippb_cyber_security",
    "primaryExamId": "ippb_cyber_security",
    "focusDocumentKey": "photo",
    "h1": "IPPB Cyber Security Experts 2026 Photo & Signature Resizer",
    "heroSpecPill": "Photo 20–50 KB • Signature 10–20 KB • Thumb 20–50 KB • Declaration 50–100 KB • Live photo guide • PDF ≤500 KB",
    "metaTitle": "IPPB Cyber Security Experts 2026 Photo & Signature Resizer | ExamResizer",
    "metaDescription": "Resize IPPB Cyber Security Experts 2026 photo 20–50 KB, signature 10–20 KB, thumb 20–50 KB and handwritten declaration 50–100 KB JPG. Separate live photo guide.",
    "source": {
      "label": "India Post Payments Bank Cyber Security Experts (contract recruitment) official scanning & upload guidelines (pp. 1–2)",
      "href": "https://ibpsreg.ibps.in/ippbcsenov26/uploads/loadpdf.php?file=k7m5p+fQ15exytvVxNzK2NjcnJt9sc%2FKYaao1bWrpok%3D&t=1LHArOLA2di0yczXwNDa083LmNWypw%3D%3D#page=1",
      "checked": "24 December 2026"
    },
    "intro": "India Post Payments Bank Cyber Security Experts (contract recruitment): the published application window is 5 to 25 December 2026, 11:59 PM IST; verify the active form for any change. This is the cyber-security specialist contract recruitment, not India Post GDS or the separate IPPB deputation process. This private browser tool prepares the four scanned JPG files separately. फोटो, हस्ताक्षर, अंगूठे का निशान और घोषणा-पत्र अलग-अलग तैयार करें।",
    "usageSteps": [
      "Prepare your recent scanned photograph (20–50 KB) and own black-ink signature (10–20 KB) in their separate JPG slots.",
      "Resize your left thumb impression to 20–50 KB and your own recruitment-specific handwritten declaration to 50–100 KB.",
      "Capture the separate live photo in the official form using its webcam or mobile QR option.",
      "Compress the applicable supporting documents to readable PDFs of at most 500 KB per tab."
    ],
    "limitations": "The listed pixels are preferred, not mandatory exact pixel values; the source directs a minimum 200 DPI scan. Use the actual declaration text and document list for your selected recruitment. This tool does not submit an application or capture the official live photo.",
    "rejectionReasons": [
      "Confusing the existing scanned photograph with the separately captured live photo.",
      "Uploading blurred or swapped document images or files outside the correct size range.",
      "Using somebody else’s signature/thumb impression or writing the declaration entirely in capitals."
    ],
    "faqs": [
      {
        "q": "What are the IPPB Cyber Security Experts 2026 photo and signature sizes?",
        "a": "JPG/JPEG photo 20–50 KB (200×230 preferred), signature 10–20 KB (140×60 preferred). Capture another live photograph in the official form."
      },
      {
        "q": "What are the IPPB Cyber Security Experts 2026 thumb impression and declaration limits?",
        "a": "Left thumb JPG/JPEG 20–50 KB, preferred 240×240 px at 200 DPI. Handwritten declaration JPG/JPEG 50–100 KB, preferred 800×400 px at 200 DPI."
      },
      {
        "q": "Is there an additional PDF upload?",
        "a": "For applicable documents, prepare one readable PDF per requested upload tab, max 500 KB each."
      },
      {
        "q": "IPPB Cyber Security Experts 2026 में फोटो और हस्ताक्षर का आकार क्या है?",
        "a": "फोटो 20–50 KB, हस्ताक्षर 10–20 KB, अंगूठे का निशान 20–50 KB और घोषणा-पत्र 50–100 KB JPG/JPEG। लाइव फोटो आधिकारिक फॉर्म में लें।"
      }
    ],
    "relatedSlugs": [
      "banking-exam-resizer",
      "all-government-exams",
      "barc-photo-signature-resizer"
    ]
  },
  {
    "slug": "nhpc-photo-signature-resizer",
    "kind": "exam",
    "examId": "nhpc_recruitment",
    "primaryExamId": "nhpc_recruitment",
    "focusDocumentKey": "photo",
    "h1": "NHPC Recruitment 2026 Photo & Signature Resizer",
    "heroSpecPill": "Photo <50 KB JPEG • Signature 25 KB limit • Individual certificates 100–400 KB PDF",
    "metaTitle": "NHPC Recruitment 2026 Photo & Signature Resizer | ExamResizer",
    "metaDescription": "Resize NHPC 2026 recruitment photo below 50 KB JPEG, signature under 25 KB conservative target and individual certificate PDFs 100–400 KB.",
    "source": {
      "label": "NHPC Advertisement NH/Talent Acquisition/07/2026 — How to Apply 6–7",
      "href": "https://www.nhpcindia.com/assests/pzi_public/job/details_1795520940_9576.pdf#page=2",
      "checked": "24 December 2026"
    },
    "intro": "NHPC recruitment advertisements 07/2026, 08/2026 and 09/2026 share these document upload limits. The published registration window is 27 November 2026 at 10 AM to 26 December 2026 at 5 PM IST; check the official NHPC Careers page for updates. फोटो, हस्ताक्षर और प्रत्येक प्रमाणपत्र की अलग PDF तैयार करें।",
    "usageSteps": [
      "Resize the colour passport JPEG to below 50 KB.",
      "Prepare a readable signature JPEG under 25 KB.",
      "Prepare each requested certificate separately at 100–400 KB PDF; review your specific advertisement and eligibility."
    ],
    "limitations": "The advertisements do not specify exact mandatory pixel dimensions or DPI for these files. The signature tool uses a conservative 24 KB maximum for the notice’s 25 KB size. Exact supporting certificates vary by post.",
    "rejectionReasons": [
      "JPEG photo at or over 50 KB.",
      "Unreadable signature or oversized file.",
      "Unreadable certificate or a PDF outside 100–400 KB."
    ],
    "faqs": [
      {
        "q": "What photo and signature size does NHPC recruitment require?",
        "a": "Colour passport JPEG below 50 KB and signature JPEG at the 25 KB limit. This tool targets under 25 KB."
      },
      {
        "q": "Does NHPC require PDFs to be separate?",
        "a": "Yes, the cited notice specifies separate readable certificate files of 100–400 KB each."
      },
      {
        "q": "NHPC में फोटो और हस्ताक्षर का आकार क्या है?",
        "a": "फोटो 50 KB से कम JPEG, हस्ताक्षर 25 KB सीमा में JPEG और प्रमाणपत्र की अलग-अलग PDF 100–400 KB रखें।"
      }
    ],
    "relatedSlugs": [
      "gate-photo-resizer",
      "barc-photo-signature-resizer",
      "all-government-exams"
    ]
  },
  {
    "slug": "up-police-si-asi-signature-resizer",
    "kind": "exam",
    "examId": "up_police_si_asi",
    "primaryExamId": "up_police_si_asi",
    "focusDocumentKey": "signature",
    "h1": "UP Police Civil SI, Confidential SI & ASI 2026 Signature Resizer & Live Photo Guide",
    "heroSpecPill": "Signature 30–50 KB JPG • 140×60 px • Live photo guide",
    "metaTitle": "UP Police SI/ASI 2026–27 Photo & Signature Resizer | 30–50 KB",
    "metaDescription": "UP Police Civil SI/PAC/SSF, Confidential SI and ASI Clerk/Accounts 2026: JPG/JPEG signature 30–50 KB (140×60 px), live photo and separate notice deadlines.",
    "source": {
      "label": "UPPRPB 01/2026 — Confidential SI/ASI, pp. 19–21 (151 posts; 17 Jan cutoff)",
      "href": "https://uppbpb.gov.in/FilesUploaded/Notice/vig_17122026468041f3-100b-42af-b723-4af0beba2241.pdf#page=20",
      "checked": "1 January 2027"
    },
    "intro": "Two separate UPPRPB recruitments share the same signature and live-photo requirements. Civil SI/PAC/SSF (25/2026, 1,668 posts) and Confidential SI/ASI Clerk/Accounts (01/2026, 151 posts) have different application deadlines. This guide is separate from Constable. यूपी पुलिस SI और ASI की दो अलग भर्तियों में हस्ताक्षर JPG/JPEG 30–50 KB, लाइव फोटो आधिकारिक फॉर्म में लें।",
    "usageSteps": [
      "Civil SI/PAC/SSF (25/2026): applications and payment 5 December 2026–4 January 2027; 7 January is fee reconciliation only. सिविल SI की अंतिम तिथि 4 जनवरी 2027।",
      "Confidential SI/ASI Clerk/Accounts (01/2026): applications and payment 18 December 2026–17 January 2027; 20 January is fee reconciliation only. गोपनीय SI/ASI की अंतिम तिथि 17 जनवरी 2027।",
      "Sign inside the 50×20 mm box and prepare your own JPG/JPEG in the signature slot.",
      "Capture the real-time photo in the UPPRPB application.",
      "Attach certificates through DigiLocker where available; scan missing certificates and follow the live portal for file limits."
    ],
    "limitations": "Neither notice states a PDF size or format for the scanned DigiLocker fallback; no guessed certificate size preset is imposed. The Civil SI and Confidential SI/ASI upload clauses were checked in both original UPPRPB PDFs. Live photo is required on the official form, not an uploaded static file. Check the official board for any later changes.",
    "rejectionReasons": [
      "Signature outside 30–50 KB, wrong format or wrong dimensions.",
      "Signature in block letters or somebody else’s signature.",
      "Blurred photo, glare, or wearing a uniform in the live picture."
    ],
    "faqs": [
      {
        "q": "What signature size applies to UP Police Civil SI, Confidential SI and ASI?",
        "a": "JPG/JPEG 30–50 KB, 50×20 mm box or 140×60 px; black ink, white paper, running signature."
      },
      {
        "q": "Do candidates upload a pre-existing passport photo?",
        "a": "No, the application takes a real-time photo. Follow the official photo capture requirements."
      },
      {
        "q": "यूपी पुलिस SI/ASI के हस्ताक्षर का आकार क्या है?",
        "a": "हस्ताक्षर JPG/JPEG 30–50 KB, 140×60 पिक्सेल या 50×20 mm बॉक्स; लाइव फोटो आधिकारिक फॉर्म में लें।"
      },
      {
        "q": "Are the Civil SI and Confidential SI/ASI deadlines the same?",
        "a": "No. Civil SI/PAC/SSF closes 4 January 2027 (fee reconciliation 7 January); Confidential SI/ASI closes 17 January 2027 (fee reconciliation 20 January). Follow your own advertisement."
      },
      {
        "q": "How do I fix an UP Police SI signature rejected for size or dimensions?",
        "a": "Use the SI/ASI signature slot for a 140×60 px JPG/JPEG in the 30–50 KB range. Sign in black ink on white paper inside the 50×20 mm box, crop without cutting off the writing, then confirm the saved size. Do not use a 10–20 KB bank-exam signature preset."
      },
      {
        "q": "यूपी पुलिस SI और ASI फॉर्म की अंतिम तारीख क्या है?",
        "a": "सिविल SI/PAC/SSF: 4 जनवरी; गोपनीय SI/ASI क्लर्क/अकाउंट्स: 17 जनवरी 2027। शुल्क समायोजन की अलग तारीखें क्रमशः 7 और 20 जनवरी हैं।"
      }
    ],
    "relatedSlugs": [
      "up-police-signature-resizer",
      "compress-image-to-50kb",
      "all-government-exams"
    ],
    "additionalSources": [
      {
        "label": "UPPRPB 25/2026 — Civil SI/PAC/SSF, §§5.7–5.11 (1,668 posts; 4 Jan cutoff)",
        "href": "https://uppbpb.gov.in/FilesUploaded/Notice/1-%20Application%20Form%20Vigyapti%20Dated-04.12.20261e36f29e-6d40-44e1-afef-f0d3ddc6d69f.pdf#page=24"
      },
      {
        "label": "Civil SI issuer notice, mirrored copy pp. 23–25",
        "href": "https://haryanajobs.in/wp-content/uploads/UP-Police-SI-Recruitment-2026-Notification.pdf#page=24"
      }
    ]
  },
  {
    "slug": "coast-guard-ac-photo-signature-resizer",
    "kind": "exam",
    "examId": "icg_ac_2028",
    "primaryExamId": "icg_ac_2028",
    "focusDocumentKey": "photo",
    "h1": "Indian Coast Guard Assistant Commandant 2028 Photo & Signature Resizer",
    "heroSpecPill": "Stage I • Photo 100–200 KB JPG • Signature 80–150 KB JPG • Separate live capture",
    "metaTitle": "Indian Coast Guard Assistant Commandant 2028 Photo & Signature Resizer | ExamResizer",
    "metaDescription": "Indian Coast Guard AC 2028 Stage I photo resizer 100–200 KB and signature resizer 80–150 KB JPG with official live photo guidance.",
    "source": {
      "label": "Indian Coast Guard issuer notice in Employment News 12–18 December 2026 (mirror), §8.6 p.38",
      "href": "https://tigovtjobs.com/wp-content/uploads/2026/12/Indian-Coast-Guard-Assistant-Commandant-Notification-2026-indgovtjobs.pdf#page=3",
      "checked": "24 December 2026"
    },
    "intro": "Prepare Indian Coast Guard Assistant Commandant 2028 Stage I scanned images using the published Employment News notice. It specifies a separate uploaded photo, live image matching during registration, and scanned signature. Verify the current dates and application instructions on joinindiancoastguard.cdac.in; revised dates have not been independently confirmed. फोटो और हस्ताक्षर अलग से तैयार करें, लाइव फोटो पंजीकरण में लें।",
    "usageSteps": [
      "Resize the latest passport JPG/JPEG to 100–200 KB.",
      "Prepare your readable scanned signature in JPG/JPEG 80–150 KB.",
      "Capture the separate live photo during registration; check the official portal for later-stage documents."
    ],
    "limitations": "The publicly available source is a scan of the issuer notice printed in Employment News; verify with the recruitment portal. No exact pixel size or DPI is stated for Stage I, and this preset is not for Navik/Yantrik or later-stage documents. No unverified date is presented.",
    "rejectionReasons": [
      "Confusing the separate photo upload and live image matching.",
      "Photo or signature outside the stated Stage I size range, or wrong file format.",
      "Using a non-current photo or unreadable signature."
    ],
    "faqs": [
      {
        "q": "What are the ICG Assistant Commandant 2028 Stage I photo and signature limits?",
        "a": "Photo 100–200 KB JPG/JPEG and signature 80–150 KB JPG/JPEG. Separate live image capture is required during registration."
      },
      {
        "q": "Are certificates required in this tool for Stage I?",
        "a": "The cited §8.6 distinguishes initial Stage I images from later Stage II supporting documents. Follow the separate later-stage notice if shortlisted."
      },
      {
        "q": "कोस्ट गार्ड असिस्टेंट कमांडेंट 2028 में फोटो और हस्ताक्षर का आकार क्या है?",
        "a": "फोटो 100–200 KB, हस्ताक्षर 80–150 KB JPG/JPEG। रजिस्ट्रेशन में अलग लाइव फोटो लें।"
      }
    ],
    "relatedSlugs": [
      "cds-photo-signature-resizer",
      "all-government-exams"
    ]
  },
  {
    "slug": "ladakh-lssssb-photo-signature-resizer",
    "kind": "exam",
    "examId": "ladakh_lssssb",
    "primaryExamId": "ladakh_lssssb",
    "focusDocumentKey": "photo",
    "h1": "Ladakh LSSSSB Graduate Recruitment 2026 Photo & Signature Resizer",
    "heroSpecPill": "Photo 5 KB–1 MB • Signature 3 KB–1 MB • JPG output",
    "metaTitle": "Ladakh LSSSSB Graduate Recruitment 2026 Photo & Signature Resizer | ExamResizer",
    "metaDescription": "Ladakh LSSSSB 2026 graduate recruitment photo resizer 5 KB–1 MB and signature 3 KB–1 MB, compliant JPG output with passport crop guide.",
    "source": {
      "label": "LSSSSB/2026/01 Graduate & Above Level notice — section 24(xi), p.14",
      "href": "https://cdn.s3waas.gov.in/s3291597a100aadd814d197af4f4bab3a7/uploads/2026/12/17976642488653.pdf#page=14",
      "checked": "24 December 2026"
    },
    "intro": "Ladakh Subordinate Services Staff Selection Board Graduate & Above Level, advertisement LSSSSB/2026/01. Published application window 22 December 2026 (10 AM) to 22 January 2027 (6 PM IST), fee by 23 January 2027 (6 PM). The scanned photographs and signatures may be JPG/JPEG or PNG; this tool produces JPG within the range. फोटो और हस्ताक्षर के सही आकार में JPG तैयार करें।",
    "usageSteps": [
      "Select a recent scanned passport style photo, full face approximately 60–70%, no cap or spectacles.",
      "Download the photo JPG 5 KB–1 MB and signature JPG 3 KB–1 MB.",
      "Review both images for clarity and submit through the official LSSSSB form."
    ],
    "limitations": "The notice permits JPG/JPEG/PNG; output here is JPG. About 3.5×4.5 cm is the photo guidance, not a mandatory exact pixel size or DPI. The tool uses a conservative 1,000 KB maximum to stay within 1 MB.",
    "rejectionReasons": [
      "Old, miniature, blurred or side-facing portrait.",
      "Photo with cap or spectacles, or illegible signature.",
      "Files outside the required size range."
    ],
    "faqs": [
      {
        "q": "What is the Ladakh LSSSSB photo size?",
        "a": "Scanned JPG/JPEG/PNG 5 KB–1 MB, passport photo about 3.5×4.5 cm, full face 60–70%."
      },
      {
        "q": "What is the LSSSSB signature upload size?",
        "a": "Scanned signature JPG/JPEG/PNG 3 KB–1 MB; the notice does not specify a pixel or DPI requirement."
      },
      {
        "q": "लद्दाख LSSSSB के फोटो और हस्ताक्षर का आकार क्या है?",
        "a": "फोटो 5 KB–1 MB, हस्ताक्षर 3 KB–1 MB। JPG/JPEG/PNG स्वीकार है, इस टूल से JPG तैयार होती है।"
      }
    ],
    "relatedSlugs": [
      "all-government-exams",
      "up-police-signature-resizer"
    ]
  },
  // ---- 6 CORE SITELINK HUB PAGES ----
  {
    slug: 'ssc-photo-signature-resizer',
    kind: 'exam',
    isSitelinkHub: true,
    primaryExamId: 'ssc',
    examId: 'ssc',
    focusDocumentKey: 'signature',
    h1: 'SSC Photo & Signature Resizer for CGL, CHSL, GD and MTS',
    heroSpecPill: 'Signature: 10–20 KB JPG • Live photo guide • Check current dimensions',
    metaTitle: 'SSC CGL, CHSL, GD & MTS Photo and Signature Resizer | ExamResizer',
    metaDescription: 'Resize SSC CGL, CHSL, GD and MTS signature to 10–20 KB JPG. Check live photo instructions, notice-specific dimensions and private browser processing.',
    source: {
      label: 'SSC CGL 2026 official notice, section 9.4–9.6 (page 18)',
      href: 'https://ssc.gov.in/api/attachment/uploads/masterData/NoticeBoards/Notice_of_adv_cgl_2026.pdf#page=18',
      checked: '1 January 2027',
    },
    additionalSources: [
      { label: 'CGL 2026 Annexure IV (page 71; alternate dimensions)', href: 'https://ssc.gov.in/api/attachment/uploads/masterData/NoticeBoards/Notice_of_adv_cgl_2026.pdf#page=71' },
      { label: 'SSC CHSL 2026 issuer notice (page 12; annexure p. 53)', href: 'https://sscsr.gov.in/indexes/pdf_view?file=pJRuXmZKzxHjdXlU23K98A%2Fkp99uV16cUUHPnsIVQ8mX6r5kzc1pOZecSQLk0OlY5%2FJ4T9MM%2BpJ3LVQ39Nn5jPpiTInsN5Ra1nFHqGjN3LJPEJXUcub4b76%2B2Yjtxbjw0KcFUlxAsTTler0E8o%2Bkuw%3D%3D&token=0751b216aaad6eb2457b2f2525895d3c1b08a045dff15168677420b38fe7afb1#page=12' },
      { label: 'SSC GD 2026 official notice (page 48)', href: 'https://ssc.gov.in/api/attachment/uploads/masterData/NoticeBoards/Notice_of_CTGD_2026.pdf#page=48' },
      { label: 'SSC MTS/Havaldar 2025 official notice (page 13)', href: 'https://ssc.gov.in/api/attachment/uploads/masterData/NoticeBoards/Notice_of_adv_mts_2025.pdf#page=13' },
    ],
    toolNotice: 'The existing SSC signature preset is 10–20 KB JPG, 709×236 px at 300 DPI (approximately 6×2 cm). CGL 2026 and CHSL 2026 notices also show about 4×2 cm in their annexures. If your current application requires different dimensions, use the linked 10–20 KB image tool below with the requested width, height and DPI. These are cycle-specific notices, not verified requirements for every future SSC exam.',
    intro: 'The CGL 2026, CHSL 2026, GD 2026 and MTS/Havaldar 2025 notices checked specify live application photography and a scanned JPG/JPEG signature between 10 and 20 KB. The main instructions generally state about 6×2 cm; CGL and CHSL annexures show about 4×2 cm. Do not treat either dimension as universal. The existing SSC tool prepares the 6×2 cm preset; use the custom image tool if your current upload slot specifies something different.',
    usageSteps: [
      'Check the notice and the live SSC form for the signature size, format and dimensions. Capture your own photograph live as instructed; do not take a photo of a printed picture.',
      'Sign clearly on plain paper. Scan or photograph your usual signature and crop away excess margins without cutting the strokes.',
      'Choose the Signature slot, upload your image, and download only after checking the file is a readable JPG between 10 and 20 KB and meets your current form dimensions.',
      'SSC सिग्नेचर 10 से 20 KB कैसे करें: अपना हस्ताक्षर चुनें, जरूरत के हिसाब से सही आकार रखें और डाउनलोड से पहले फाइल साइज व साफ़ हस्ताक्षर जांचें। लाइव फोटो सरकारी पोर्टल पर ही लें।',
    ],
    limitations: 'File size alone does not establish acceptance. Use the current official instructions, including any applicable Aadhaar-authentication or special document rules; this tool cannot submit or approve an SSC application.',
    rejectionReasons: [
      'Trying to upload or photograph a printed portrait when live capture is required.',
      'A signature under 10 KB or over 20 KB for the cited notice cycles, or the wrong JPG/JPEG format.',
      'Using a fixed pixel size without checking the current SSC form, or submitting a cropped or blurred signature.',
    ],
    faqs: [
      { q: 'What is the SSC CGL signature size in KB?', a: 'The CGL 2026 notice specifies a JPG/JPEG scanned signature between 10 and 20 KB. The main notice quotes about 6×2 cm, while Annexure IV quotes about 4×2 cm. Follow the dimensions shown in your actual application.' },
      { q: 'What size should I use for SSC GD, CHSL and MTS signatures?', a: 'For GD 2026, CHSL 2026 and MTS/Havaldar 2025, the cited notices specify 10–20 KB JPG/JPEG. GD 2026 gives about 6×2 cm at 300 DPI. CHSL 2026 has a dimension discrepancy in its annexure. Check your own recruitment notice, especially for later cycles.' },
      { q: 'How many pixels is a 6×2 cm SSC signature at 300 DPI?', a: 'Approximately 709×236 pixels. If the form specifies 4×2 cm at 300 DPI instead, that is approximately 472×236 pixels. These conversions are not additional official requirements; match the current portal.' },
      { q: 'SSC signature 10–20 KB कैसे बनाएं?', a: 'सफेद कागज़ पर साफ़ हस्ताक्षर करें, फोटो या स्कैन चुनें और 10–20 KB JPG में बदलें। पोर्टल में दिया गया साइज़ और DPI अलग हो तो custom image tool इस्तेमाल करें।' },
      { q: 'Do I need a resized passport photo for SSC?', a: 'The CGL 2026, CHSL 2026, GD 2026 and MTS 2025 notices checked use live photograph capture. Use a webcam or the officially instructed app; do not upload a pre-existing portrait in place of live capture.' },
      { q: 'Why is my signature smaller than 10 KB after cropping?', a: 'Simple signature images can compress to very small JPGs. The preset targets the 10–20 KB range and may add a JPEG comment segment if necessary, without changing visual pixels. Check the downloaded file and current portal.' },
    ],
    relatedSlugs: ['compress-image-to-20kb', 'signature-resizer', 'compress-image-to-50kb', 'compress-pdf-to-200kb', 'all-government-exams'],
  },
  {
    slug: 'upsc-photo-resizer',
    kind: 'exam',
    isSitelinkHub: true,
    primaryExamId: 'upsc',
    examId: 'upsc',
    focusDocumentKey: 'photo',
    h1: 'UPSC Photo, Triple Signature & PDF Resizer',
    heroSpecPill: 'Photo: 20–200 KB (300 KB OTR) • Triple Sign: 20–100 KB • PDFs: 50–300 KB',
    metaTitle: 'UPSC Photo & Image Resizer (CSE, NDA, CDS) | ExamResizer',
    metaDescription:
      'Resize UPSC CSE, NDA and CDS photos, triple signatures and Photo IDs to their listed limits. Free, private browser processing for JPG and PDF files.',
    intro:
      'Prepare UPSC CSE, NDA, CDS and CAPF uploads in their document slots. Resize application and OTR photos, create the required triple-signature image, and process Photo ID as JPG or PDF to the displayed limits.',
    rejectionReasons: [
      'Uploading a single signature instead of the mandatory 3 stacked signatures on a single white sheet.',
      'Submitting a password-protected e-Aadhaar or DigiLocker PDF for DOB or Photo ID.',
      'Over-compressing 10th marksheet PDF below the minimum 50 KB threshold.',
      'Using transparent PNG backgrounds that turn solid black after JPG conversion.',
    ],
    faqs: [
      {
        q: 'What is the difference between UPSC OTR and CSE application photo limits?',
        a: 'UPSC OTR allows up to 300 KB, while individual exam applications require 20–200 KB (minimum 350×350 px). Use the OTR/Form toggle right on the Photo card.',
      },
      {
        q: 'How do I create the UPSC Triple Signature JPG?',
        a: 'Sign 3 times vertically on plain white paper, or upload 3 separate signature photos in our Guided UPSC 3-Sign Tool to stack them into one 400×400 px JPG (20–100 KB).',
      },
      {
        q: 'Should UPSC Photo ID be uploaded as PDF or JPG?',
        a: 'Older CSE slots accept 20–300 KB A4 PDF while the newer Universal Profile portal accepts 20–200 KB JPG. Switch between Output as PDF and Output as JPG on the Photo ID card.',
      },
      {
        q: 'Can I resize photos, signatures, and Photo ID for UPSC CDS and NDA?',
        a: 'Yes. The UPSC workspace supports CDS and NDA photo sizing, the UPSC triple-signature JPG workflow, and Photo ID processing as JPG or PDF. Follow the limits shown for the selected slot and the current notification.',
      },
    ],
    relatedSlugs: [
      'cds-photo-signature-resizer',
      'nda-photo-signature-resizer',
      'compress-pdf-to-300kb',
      'photo-to-pdf-under-300kb',
      'ssc-photo-signature-resizer',
    ],
  },
  {
    slug: 'barc-photo-signature-resizer',
    kind: 'exam',
    examId: 'barc_oces_dgfs_2027',
    primaryExamId: 'barc_oces_dgfs_2027',
    focusDocumentKey: 'photo',
    h1: 'BARC OCES/DGFS 2027 Photo & Signature Resizer',
    heroSpecPill: 'Photo: 20–50 KB JPG • 3.5×4.5 cm • Signature: >10–20 KB JPG • 4.5×2 cm',
    metaTitle: 'BARC Photo & Signature Resizer 2027 (20–50 KB, 10–20 KB)',
    metaDescription: 'Resize BARC OCES/DGFS 2027 photo to 20–50 KB JPG, 3.5×4.5 cm, and signature to over 10–20 KB JPG, 4.5×2 cm. Free, private image resizer.',
    source: {
      label: 'Official BARC OCES/DGFS 2027 Information Brochure — Step 6',
      href: 'https://documents-oces-dgfs-ddfs.onlinereg.in/common/Information_brochure_OCES_DGFS-2027.pdf#page=21',
      checked: '1 January 2027',
    },
    intro: 'Use the BARC 2027 image resizer for the OCES/DGFS scientific officer application. The brochure lists 12 January 2027 as the online registration deadline; confirm the current application portal before submitting. Prepare the portrait JPG/JPEG at 20–50 KB and a horizontal signature JPG/JPEG of more than 10 KB and at most 20 KB. BARC specifies physical proportions; this tool provides suggested pixel crops rather than claiming mandatory DPI. BARC आवेदन के लिए फोटो और हस्ताक्षर अलग-अलग तैयार करें।',
    usageSteps: [
      'Choose the passport photograph tool to resize a recent clear portrait to 20–50 KB.',
      'Choose the signature resizer, crop your signature in the 4.5×2 cm ratio and review its size and legibility.',
      'Download both JPGs and follow the live BARC form for any additional GATE scorecard, category or fee-exemption documents.',
    ],
    limitations: 'This is the OCES/DGFS 2027 photograph and signature tool, not an official BARC application portal and not a DDFS or other recruitment preset. The 2027 brochure does not mandate an exact DPI or pixel count for these uploads. Verify the live form before submitting.',
    rejectionReasons: [
      'Photo outside 20–50 KB or signature not greater than 10 KB or above 20 KB.',
      'Photo or signature not in JPG/JPEG format.',
      'Portrait or signature with incorrect proportions or unclear details.',
    ],
    faqs: [
      { q: 'What is the BARC OCES/DGFS 2027 photo size?', a: 'Use a recent passport-sized JPG/JPEG of 20–50 KB, 3.5 cm wide and 4.5 cm high.' },
      { q: 'What is the BARC 2027 signature size?', a: 'The signature is a horizontal JPG/JPEG of 4.5 cm wide by 2 cm high. Section 5.1.9 is stricter than the Step 6 shorthand: the file should be more than 10 KB and not larger than 20 KB.' },
      { q: 'Does BARC require 300 DPI or a specific pixel size?', a: 'The brochure specifies centimetres and file size, not a required DPI or exact pixel count. Suggested crops are 350×450 px for the photo and 450×200 px for the signature; follow any live form validation.' },
      { q: 'My signature is exactly 10 KB. Is that accepted for BARC?', a: 'No, Section 5.1.9 requires more than 10 KB and no more than 20 KB. Use the dedicated signature slot, aim for about 11–19 KB, and check both its size and readability before uploading.' },
      { q: 'BARC 2027 फोटो और हस्ताक्षर कितने KB के होने चाहिए?', a: 'फोटो 20–50 KB JPG/JPEG (3.5×4.5 सेमी) और हस्ताक्षर 10 KB से अधिक से 20 KB तक JPG/JPEG (4.5×2 सेमी) रखें।' },
    ],
    relatedSlugs: ['gate-photo-resizer', 'upsc-photo-resizer', 'cds-photo-signature-resizer', 'compress-image-to-20kb', 'image-compressor', 'all-government-exams'],
  },
  {
    slug: 'rrb-group-d-photo-signature-resizer',
    kind: 'exam',
    examId: 'rrb_group_d',
    primaryExamId: 'rrb_group_d',
    focusDocumentKey: 'signature',
    h1: 'RRB Group D Photo & Signature Resizer (Level 1)',
    heroSpecPill: 'CEN 09/2025 reference • Signature 30–49 KB JPG • Live photo on RRB form • SC/ST travel PDF <400 KB',
    metaTitle: 'RRB Group D Photo & Signature Resizer 30–49 KB | Level 1',
    metaDescription: 'Railway RRB Group D (CEN 09/2025) signature resizer: 30–49 KB JPG, minimum 140×60 px, 100 DPI scan. Live photo guide and SC/ST travel pass PDF below 400 KB.',
    source: {
      label: 'Official RRB Level 1 detailed CEN 09/2025, §§16.4–16.5.2',
      href: 'https://rrbajmer.gov.in/Upload_PDF/Final-Detailed%20CEN%2009-2025%20Level-1-updated%20on%2030012026-639054049190206941.pdf#page=31',
      checked: '23 December 2026',
    },
    intro: 'This Railway Group D image resizer follows the published Level 1 CEN 09/2025 (2026 application window now closed). Prepare a signature JPG or JPEG in the 30–49 KB range; a live photograph must be captured on the official RRB application form, not uploaded here. If a future notification is released, confirm its own requirements before using this tool. रेलवे ग्रुप डी के हस्ताक्षर का आकार 30–49 KB रखें और फोटो आवेदन फॉर्म में लाइव लें।',
    usageSteps: [
      'Write your signature in running handwriting in black ink on white paper and scan at least 100 DPI.',
      'Resize the signature in this tool. Keep it centered and fully visible in the designated 35×20 mm scan box; use at least 140×60 px.',
      'Only if requesting SC/ST free railway travel, prepare a clear valid certificate PDF strictly below 400 KB.',
      'Follow the next official RRB notification and capture your live photograph within the application form when available.',
    ],
    limitations: 'This page is a reference to CEN 09/2025, not an announcement of an open application or a verified future-cycle specification. The 350×200 px / 254 DPI output is a tool preset consistent with the scan box, not an exact mandatory resolution. RRB specifies minimum source scan resolution and minimum image dimensions.',
    rejectionReasons: [
      'Attempting to upload an existing photo instead of the required live photograph on the RRB form.',
      'Signature below 30 KB, above 49 KB, or smaller than 140×60 px.',
      'Non-black ink, non-white paper, block/capital letters, partial or unclear signature.',
      'For travel pass applicants, a certificate that is unclear, invalid or not below 400 KB.',
    ],
    faqs: [
      { q: 'What is the RRB Group D signature size in KB and pixels?', a: 'Detailed CEN 09/2025 specifies JPG/JPEG, 30–49 KB, at least 140×60 px, with a minimum 100 DPI source scan. Center the signature inside the 35×20 mm scan box. Larger pixel dimensions meeting the minimum are not an error by themselves.' },
      { q: 'Do I need to resize a photo for Railway Group D?', a: 'No pre-existing photograph is uploaded under CEN 09/2025. The official form requires live capture using a webcam or mobile front camera. Follow the official notice for the next cycle.' },
      { q: 'Can a PwBD candidate use a fingerprint instead of a signature?', a: 'The detailed CEN allows certain PwBD candidates whose disability prevents signing to upload an applicable fingerprint, in the stated preference order. Follow that specific official exception; other candidates should upload their own signature.' },
      { q: 'What is the PDF file size for the SC/ST free railway travel certificate?', a: 'The optional certificate for candidates requesting free railway travel must be a clear valid PDF under 400 KB. This tool processes to a conservative maximum.' },
      { q: 'रेलवे ग्रुप डी में फोटो और हस्ताक्षर का आकार क्या है?', a: 'CEN 09/2025 के अनुसार पहले से फोटो अपलोड नहीं होती; लाइव फोटो RRB फॉर्म में लें। हस्ताक्षर JPG/JPEG 30–49 KB, न्यूनतम 140×60 पिक्सेल और कम से कम 100 DPI पर स्कैन करें। नए नोटिस के निर्देश अलग हो सकते हैं।' },
    ],
    relatedSlugs: ['rrb-ntpc-image-resizer', 'ssc-photo-signature-resizer', 'up-police-signature-resizer', 'all-government-exams', 'compress-pdf-to-300kb'],
  },
  {
    slug: 'neet-jee-photo-resizer',
    kind: 'dual_exam',
    isSitelinkHub: true,
    examIds: ['neet_ug', 'jee_main_2027'],
    focusDocumentKey: 'photo',
    h1: 'NEET & JEE Photo, Postcard & Signature Resizer (NTA)',
    heroSpecPill: 'Passport Photo: 10–200 KB • NEET Postcard 4×6" • JEE Signature: 10–100 KB • PDFs: 50–300 KB',
    metaTitle: 'NEET & JEE Photo Resizer – NTA 10–200 KB Passport, Postcard & Signature',
    metaDescription:
      'Switch instantly between NEET UG and JEE Main 2027 presets. Resize passport photos, 4x6 postcard photos, signatures, and category PDFs.',
    rejectionReasons: [
      'Less than 80% face visibility or cropped ears in NTA NEET / JEE passport photographs.',
      'Glare or reflection on spectacles/glasses causing automated NTA validation errors.',
      'Uploading a passport photo instead of the 4×6 inch (1200×1800 px, 300 DPI) postcard photo in NEET.',
      'Using a signature outside the chosen exam’s own upload limit.',
    ],
    faqs: [
      {
        q: 'What are the NTA photo rules for both NEET UG and JEE Main?',
        a: 'Both NEET UG and JEE Main require a recent colour JPG (10–200 KB) on a white background with 80% face coverage (including ears) and no glare on spectacles.',
      },
      {
        q: 'Does JEE Main also require a 4×6 inch postcard photograph?',
        a: 'No, the 4×6 inch postcard photo and 10-finger thumb impression sheet are specific to NEET UG. Use the exam toggle above to see exact required slots.',
      },
      {
        q: 'What is the JEE Main 2027 signature size?',
        a: 'JEE Main 2027 requires a clearly legible JPG/JPEG between 10 and 100 KB. Choose the correct exam toggle; NEET uses a different preset.',
      },
    ],
    relatedSlugs: [
      'neet-photo-resizer',
      'jee-main-photo-resizer',
      'gate-photo-resizer',
      'compress-pdf-to-300kb',
    ],
  },
  {
    slug: 'compress-image-to-20kb',
    kind: 'kb_image',
    isSitelinkHub: true,
    minKB: 10,
    maxKB: 20,
    h1: 'Compress Image to 20KB Online',
    heroSpecPill: '10–20 KB JPG preset • Adjustable size, pixels & DPI',
    metaTitle: 'Compress Image to 20KB Online Free | Photo & Signature Resizer',
    metaDescription: 'Compress photo or signature to 20 KB or a 10–20 KB JPG range. Adjust pixels and DPI, review the result, and download without uploading to a server.',
    intro: 'Make a photo or signature JPG up to 20 KB. The starting preset is 10–20 KB because some application forms have both a minimum and a maximum. If your destination says only “under 20 KB”, clear Min KB; do not increase an existing acceptable file just to reach 20 KB.',
    usageSteps: [
      'Choose a JPG, PNG, WebP or HEIC file. For a signature, start with a clear crop around the handwriting.',
      'Keep Max KB at 20. Keep Min KB at 10 only if your form specifies that minimum, and enter width, height or DPI only when required.',
      'Click Convert to White-BG JPG, inspect the preview, displayed file size and dimensions, then download the JPG.',
      'फोटो 20 KB कैसे करें: फोटो चुनें, Max KB में 20 रखें, जरूरत हो तो Min KB हटाएं। Convert दबाकर फाइल का साइज और फोटो की साफ़ क्वालिटी जांचें, फिर डाउनलोड करें।',
    ],
    limitations: '20 KB is a target maximum, not a promise that every input will be exactly 20 KB. Highly detailed images may remain above the limit; use smaller valid dimensions or a clearer source, and do not submit a file that fails the portal requirements.',
    rejectionReasons: [
      'Rounding the displayed KB value without checking the actual download size; this tool uses 1 KB = 1024 bytes.',
      'Keeping a 10 KB minimum when the upload field has no minimum, or reducing a signature below a required minimum.',
      'Using the wrong file format, changing required pixel dimensions, or making handwriting unreadable.',
    ],
    faqs: [
      { q: 'How do I reduce a photo to below 20 KB?', a: 'Choose the photo, clear Min KB if there is no minimum, keep Max KB at 20, and convert to JPG. If the resulting size is too large, try smaller permitted pixel dimensions. Inspect the final file before uploading.' },
      { q: 'Will my file be exactly 20 KB?', a: 'Not necessarily. The tool targets the selected range or maximum. A clear 18 KB JPG is within a 20 KB maximum when the portal has no contrary minimum or dimension limit.' },
      { q: 'Can I resize a signature between 10 and 20 KB?', a: 'Yes, the default range is 10–20 KB. Check the current exam-specific requirements; the linked SSC resizer provides the relevant live photo guidance and notice links.' },
      { q: 'Can I set pixels and DPI as well as KB?', a: 'Yes. Enter the requested width and height and select 200 or 300 DPI when required. A DPI setting alone does not add image detail.' },
      { q: '20 KB की फोटो बनाने के लिए क्या अपलोड करनी पड़ेगी?', a: 'फोटो अपने ब्राउज़र में चुनें। प्रोसेसिंग आपके डिवाइस पर होती है; फाइल सर्वर पर अपलोड नहीं होती। JPG डाउनलोड करने से पहले साइज और क्वालिटी जांचें।' },
      { q: 'What if a UP Police form asks for a 30–50 KB signature?', a: 'Use the dedicated UP Police signature guide or the 50 KB tool instead. A 20 KB file would not meet a 30 KB minimum.' },
    ],
    relatedSlugs: ['compress-image-to-50kb', 'resize-image-to-100kb', 'signature-resizer', 'ssc-photo-signature-resizer', 'up-police-signature-resizer', 'passport-size-photo-maker'],
  },
  {
    slug: 'banking-exam-resizer',
    kind: 'exam',
    isSitelinkHub: true,
    primaryExamId: 'banking_ibps_sbi',
    examId: 'banking_ibps_sbi',
    focusDocumentKey: 'photo',
    h1: 'Banking Exam Photo, Sign, Thumb & Declaration Resizer (IBPS / SBI)',
    heroSpecPill: 'Photo: 200×230 px (20–50 KB) • Sign: 140×60 px • Thumb: 240×240 px • Decl: 800×400 px • 200 DPI',
    metaTitle: 'Banking Exam Resizer – IBPS PO, Clerk, SBI, RBI, LIC Photo & Thumb Tool',
    metaDescription:
      'Resize IBPS PO/Clerk, SBI PO/Clerk, RBI and LIC documents to strict 200 DPI pixel specs: 200x230 photo, 140x60 sign, 240x240 thumb & 800x400 declaration.',
    rejectionReasons: [
      'Uploading a photo that is not strictly 200×230 px or missing 200 DPI JFIF header density.',
      'Handwritten declaration falling below 50 KB or written in ALL CAPITAL LETTERS.',
      'Signature written in blue ink or exceeding 20 KB (140×60 px strict box).',
      'Smudged left thumb ridges or dimensions different from 240×240 px.',
    ],
    faqs: [
      {
        q: 'Are IBPS PO, IBPS Clerk, SBI PO and LIC AAO sizes identical?',
        a: 'Yes. IBPS, SBI, RBI Assistant, LIC and NIACL portals follow the same strict 200 DPI dimensions: Photo (200×230 px, 20–50 KB), Signature (140×60 px, 10–20 KB), Left Thumb (240×240 px, 20–50 KB), and Declaration (800×400 px, 50–100 KB).',
      },
      {
        q: 'Why does IBPS reject my 800×400 handwritten declaration if it looks clear?',
        a: 'IBPS enforces a 50 KB minimum on the handwritten declaration. Simple black-on-white scans often save at 35 KB; ExamResizer pads it cleanly to 50–100 KB.',
      },
      {
        q: 'Does Banking Exam Resizer set 200 DPI metadata automatically?',
        a: 'Yes. Every IBPS/SBI slot automatically patches bytes 13–17 of the JFIF APP0 header to exact 200 DPI.',
      },
    ],
    relatedSlugs: [
      'ibps-po-thumb-resizer',
      'compress-image-to-50kb',
      'compress-image-to-20kb',
      'ssc-photo-signature-resizer',
    ],
  },
  {
    slug: 'all-government-exams',
    kind: 'directory',
    isSitelinkHub: true,
    h1: `All ${EXAMS.length} Indian Exam Document Presets`,
    heroSpecPill: 'Central • Banking • Defence • NTA & Teaching • Police • Patwari & Clerk • State PSC',
    metaTitle: `All ${EXAMS.length} Exam Photo & Signature Sizes | ExamResizer`,
    metaDescription:
      `Browse photo, signature, thumb impression and PDF upload guidance for all ${EXAMS.length} Indian exam presets: UPSC, SSC, RRB, IBPS, AFCAT, NEET, JEE, GATE, BARC, UP Police, BPSC & more.`,
    rejectionReasons: [
      'Using outdated 2022–2023 blog pixel charts instead of current 2026–2027 OTR and Live Photo portal rules.',
      'Uploading scanned PDFs with owner/user passwords from DigiLocker or e-Aadhaar.',
      'Ignoring state-specific tools like UPSSSC dual-script sign or MPESB 3-box combined sheet.',
    ],
    faqs: [
      {
        q: 'How many government exams are included in ExamResizer?',
        a: `ExamResizer covers ${EXAMS.length} major Central, Banking, Defence, NTA/Teaching, State Police, Patwari/Clerk, and State PSC presets.`,
      },
      {
        q: 'Are my photos and Aadhaar/marksheet PDFs uploaded to any server?',
        a: 'Never. Every crop, binary-search KB fit, DPI patch, and PDF compression runs 100% locally inside your own browser.',
      },
      {
        q: 'Can I search by exam nickname like IAS, Daroga, or Vyapam?',
        a: 'Yes. Use the filter box above to match official names, abbreviations, and regional aliases instantly.',
      },
    ],
    relatedSlugs: [
      'ssc-photo-signature-resizer',
      'upsc-photo-resizer',
      'banking-exam-resizer',
      'neet-jee-photo-resizer',
    ],
  },

  // ---- DEDICATED HIGH-INTENT EXAM PAGES ----
  {
    slug: 'ssc-cgl-signature-resizer',
    kind: 'exam',
    searchName: 'SSC CGL',
    examId: 'ssc',
    focusDocumentKey: 'signature',
    h1: 'SSC CGL Signature & Photo Resizer (10–20 KB)',
    heroSpecPill: 'Signature: 10–20 KB • 6.0×2.0 cm • 300 DPI • Live Photo Guide',
    metaTitle: 'SSC CGL Signature Resizer (10–20 KB, 6×2 cm) & MySSC Live Photo Rules',
    metaDescription:
      'Resize your SSC CGL Tier-1/Tier-2 signature to exact 10–20 KB at 300 DPI (6.0x2.0 cm) and verify MySSC live photograph guidelines.',
    rejectionReasons: [
      'Signature width-to-height ratio not matching 6.0×2.0 cm (3:1 horizontal strip).',
      'Signature file size below 10 KB or above 20 KB causing ssc.gov.in upload rejection.',
      'Uploading a blurred mobile screenshot or miniature signature surrounded by gray shadows.',
    ],
    faqs: [
      {
        q: 'What is the SSC CGL signature size for ssc.gov.in OTR?',
        a: 'SSC CGL requires a horizontal JPG signature between 10 KB and 20 KB in 6.0×2.0 cm proportion (709×236 px at 300 DPI).',
      },
      {
        q: 'Is running-hand signature mandatory for SSC CGL?',
        a: 'Yes. Signatures in ALL CAPITAL LETTERS or disconnected block letters are rejected during SSC scrutiny.',
      },
      {
        q: 'Do I also need to resize a passport photo for SSC CGL?',
        a: 'No. SSC CGL uses live webcam/MySSC App photo capture. Only signature (and PwBD scribe PDF if applicable) are uploaded as files.',
      },
    ],
    relatedSlugs: [
      'ssc-photo-signature-resizer',
      'ssc-chsl-signature-resizer',
      'compress-image-to-20kb',
      'upsc-photo-resizer',
    ],
  },
  {
    slug: 'ssc-chsl-signature-resizer',
    kind: 'exam',
    searchName: 'SSC CHSL',
    examId: 'ssc',
    focusDocumentKey: 'signature',
    h1: 'SSC CHSL (10+2) Signature Resizer (10–20 KB)',
    heroSpecPill: 'Signature: 10–20 KB • 300 DPI • 6.0×2.0 cm • MySSC Live Capture',
    metaTitle: 'SSC CHSL Signature Resizer (10–20 KB, 300 DPI) & Live Photo Rules',
    metaDescription:
      'Format SSC CHSL 10+2 signature to exact 10–20 KB JPG at 300 DPI and review MySSC live photo capture instructions in seconds.',
    rejectionReasons: [
      'Photographing a printed passport photo during MySSC live capture (instant rejection).',
      'Signature scanned on ruled notebook paper instead of plain white unruled paper.',
      'Signature file size exceeding 20 KB or missing clean 3:1 horizontal framing.',
    ],
    faqs: [
      {
        q: 'Can I use the same resized signature for SSC CHSL and SSC MTS?',
        a: 'Yes. SSC OTR shares one 10–20 KB (6.0×2.0 cm) signature across SSC CGL, CHSL, MTS, GD, CPO and Stenographer.',
      },
      {
        q: 'What background should I use for the SSC CHSL Live Photo?',
        a: 'Stand in front of a plain light-colored wall in good lighting without wearing a cap, mask, or dark glasses.',
      },
      {
        q: 'What ink color is safest for SSC CHSL signature?',
        a: 'Use a black ink ballpoint or gel pen on clean white A4 paper.',
      },
    ],
    relatedSlugs: [
      'ssc-photo-signature-resizer',
      'ssc-cgl-signature-resizer',
      'compress-image-to-20kb',
      'up-police-signature-resizer',
    ],
  },
  {
    slug: 'nda-photo-signature-resizer',
    kind: 'exam',
    searchName: 'NDA',
    examId: 'upsc',
    focusDocumentKey: 'photo',
    h1: 'UPSC NDA Photo & Triple Signature Resizer (20–200 KB)',
    heroSpecPill: 'Photo: 20–200 KB (300 KB OTR) • 3-Sign: 20–100 KB • Photo ID: 20–300 KB',
    metaTitle: 'NDA Photo & Signature Resizer (UPSC OTR 20–200 KB, Triple Sign, ID PDF)',
    metaDescription:
      'Resize UPSC NDA I & II passport photo (20–200 KB), build the mandatory 3-signature sheet, and format Class 10 / Photo ID PDFs under 300 KB.',
    rejectionReasons: [
      'Uploading only 1 signature instead of UPSC’s 3-signature vertical stack.',
      'Photo resolution smaller than 350×350 px on the UPSC OTR portal.',
      'Forgetting to keep the exact same original Photo ID uploaded here for the NDA exam hall.',
    ],
    faqs: [
      {
        q: 'What photo size does UPSC NDA accept?',
        a: 'UPSC NDA application forms accept 20–200 KB JPG (minimum 350×350 px, recommended 350×450 px), while OTR allows up to 300 KB.',
      },
      {
        q: 'Does NDA require the 3-signature format?',
        a: 'Yes. On the UPSC Universal / OTR portal, candidates must upload 3 signatures stacked top-to-bottom in one JPG (20–100 KB).',
      },
      {
        q: 'Which document proves Date of Birth for NDA?',
        a: 'Class 10th Marksheet / Matriculation Certificate uploaded as an unlocked A4 PDF between 50 KB and 300 KB.',
      },
    ],
    relatedSlugs: [
      'upsc-photo-resizer',
      'afcat-photo-resizer',
      'compress-pdf-to-300kb',
      'photo-to-pdf-under-300kb',
    ],
  },
  {
    slug: 'cds-photo-signature-resizer',
    kind: 'exam',
    examId: 'upsc',
    selfCanonical: true,
    searchName: 'CDS',
    documentKeys: ['signature', 'photo'],
    focusDocumentKey: 'signature',
    h1: 'CDS Photo & Signature Resizer (UPSC CDS I 2027)',
    heroSpecPill: '3-signature sheet • Photo upload + live capture • Free browser tool',
    metaTitle: 'CDS Signature Resizer & Photo Resizer (UPSC CDS I 2027) | ExamResizer',
    metaDescription: 'Resize CDS signatures and photos for the UPSC application. Create the 3-signature JPG, check the photo and live capture rules, and download privately.',
    source: {
      label: 'UPSC CDS I 2027 Exam Notice 04/2027 (2 December 2026)',
      href: 'https://www.upsc.gov.in/active-examinations/combined-defence-services-examination-i-2027/',
      checked: '15 December 2026',
    },
    intro: 'Applying for the Combined Defence Services Examination? The CDS I 2027 notice requires a photo upload and a separate live photograph during the Common Application Form (CAF). Use your own three black-ink signatures, arranged vertically on plain white paper, for the signature upload. This page focuses on those two files; the UPSC workspace also supports other documents.',
    usageSteps: [
      'Write your own signature three times, one below another, on a clean white sheet. Photograph or scan it in bright, even light.',
      'Open the guided 3-sign stack tool if you already have three separate images of your own signatures, or crop a complete signature sheet using the signature slot.',
      'Review the JPEG preview and the file size, then download. Use the photo slot separately and check the current document instructions in the UPSC CAF before submitting.',
    ],
    limitations: 'The file sizes shown are ExamResizer’s existing UPSC presets, not an independently verified CDS I 2027 KB or pixel limit. For the exact current upload size and dimensions, follow Instructions and FAQs on the official application portal. A resized picture cannot replace the required live capture.',
    rejectionReasons: [
      'Submitting a single signature instead of three separate signatures on one sheet.',
      'Using pale ink, a cluttered background, or a crop that cuts off any of the signatures.',
      'Treating an uploaded photo as a substitute for the separate live capture in the CAF.',
      'Using an old size chart instead of checking the current UPSC application instructions.',
    ],
    faqs: [
      { q: 'How do I use the CDS signature resizer?', a: 'Upload your complete three-signature sheet or use the guided stack for three separate images of signatures you have actually written. Preview and download one JPEG from the signature slot.' },
      { q: 'Does the CDS I 2027 form need three signatures?', a: 'Yes. Notice 04/2027 explains that the applicant signs three times vertically on plain white paper with black ink and submits the legible image in the common application form.' },
      { q: 'Can I use the CDS photo resizer instead of live photo capture?', a: 'No. The CDS I 2027 notice calls for both a photo upload and a live photograph captured in the official CAF.' },
      { q: 'What are the CDS photo and signature size limits?', a: 'The tool displays the existing UPSC presets. The CDS exam notice refers applicants to the current upload instructions on upsconline.nic.in for technical sizes. Confirm those limits for your exact form.' },
      { q: 'Are my CDS photo and signature files uploaded to ExamResizer?', a: 'No. You prepare and download your files in your own browser, then submit them yourself to the official UPSC application.' },
    ],
    relatedSlugs: ['upsc-photo-resizer', 'nda-photo-signature-resizer', 'afcat-photo-resizer', 'all-government-exams'],
  },
  {
    slug: 'gate-photo-resizer',
    kind: 'exam',
    primaryExamId: 'gate',
    examId: 'gate',
    focusDocumentKey: 'photo',
    h1: 'GATE 2027 Photo & Signature Resizer (IIT Madras)',
    heroSpecPill: 'Photo: 200×260–530×690 px (5–600 KB) • Sign: 1:2.75–1:3.75 Ratio (3–300 KB)',
    metaTitle: 'GATE 2027 Photo & Signature Resizer (IIT Madras Exact Pixel & Ratio)',
    metaDescription:
      'Resize GATE 2027 photograph (350x450 px, 60–70% face coverage) and signature (420x140 px, strict 1:2.75–1:3.75 aspect ratio) for GOAPS portal.',
    rejectionReasons: [
      'Face occupying less than 60% of the photograph height or wearing tinted glasses.',
      'Signature aspect ratio outside the strict 1:2.75 to 1:3.75 height-to-width window.',
      'Dimensions outside GOAPS bounds (Photo 200×260 to 530×690 px; Sign 250×80 to 580×180 px).',
    ],
    faqs: [
      {
        q: 'What pixel size is guaranteed to pass GATE 2027 GOAPS validation?',
        a: 'Our preset targets 350×450 px for the photo (strictly inside 200×260 to 530×690 px) and 420×140 px for the signature (exact 1:3 ratio inside 1:2.75–1:3.75).',
      },
      {
        q: 'What is the maximum KB size for GATE 2027 photo and signature?',
        a: 'GOAPS allows 5–600 KB for the photograph and 3–300 KB for the signature in JPEG/JPG format.',
      },
      {
        q: 'Can I sign with dark blue ink for GATE?',
        a: 'Yes. GATE accepts either black or dark blue ink running-hand signatures on a white background.',
      },
    ],
    relatedSlugs: [
      'jee-main-photo-resizer',
      'neet-photo-resizer',
      'upsc-photo-resizer',
      'compress-image-to-50kb',
    ],
  },
  {
    slug: 'neet-photo-resizer',
    kind: 'exam',
    examId: 'neet_ug',
    primaryExamId: 'neet_ug',
    focusDocumentKey: 'photo',
    h1: 'NEET UG Photo, 4×6 Postcard & 10-Finger Resizer',
    heroSpecPill: 'Photo: 10–200 KB (200 DPI) • Postcard: 4×6" (300 DPI) • Sign: 4–50 KB • 10-Finger: 10–200 KB',
    metaTitle: 'NEET UG Photo Resizer (10–200 KB), 4×6 Postcard Photo & 10-Finger Sheet',
    metaDescription:
      'Format NEET UG passport photo (200 DPI), 4x6 postcard photo (300 DPI), signature, 10-finger thumb impression and 50–300 KB PDFs locally.',
    rejectionReasons: [
      'Face covering less than 80% of the passport photo frame or non-white background.',
      'Uploading a passport-size crop instead of the 4×6 inch (1200×1800 px, 300 DPI) postcard photo.',
      'Unclear or cut-off fingers on the Left & Right Hand 10-finger impression sheet.',
      'PDF certificates compressed below 50 KB or locked with a password.',
    ],
    faqs: [
      {
        q: 'Why does NEET UG ask for both Passport and Postcard photos?',
        a: 'The passport photo (3.5×4.5 cm, 200 DPI) goes on the admit card header, while the 4×6 inch postcard photo (1200×1800 px, 300 DPI) is pasted at the exam centre.',
      },
      {
        q: 'What should be on the NEET 10-fingers & thumb impression upload?',
        a: 'All 10 fingers and thumbs of both left and right hands scanned together on a single white sheet (10–200 KB JPG).',
      },
      {
        q: 'What are the NEET PDF limits for 10th, Category and Address Proof?',
        a: 'All NEET UG supporting documents require unlocked A4 PDFs between 50 KB and 300 KB.',
      },
    ],
    relatedSlugs: [
      'neet-jee-photo-resizer',
      'jee-main-photo-resizer',
      'compress-pdf-to-300kb',
      'photo-to-pdf-under-300kb',
    ],
  },
  {
    slug: 'jee-main-photo-resizer',
    kind: 'exam',
    examId: 'jee_main_2027',
    primaryExamId: 'jee_main_2027',
    focusDocumentKey: 'photo',
    h1: 'JEE Main 2027 Photo & Signature Resizer',
    heroSpecPill: 'Photo: 10–200 KB JPG • Live photo required • Signature: 10–100 KB JPG • Class 10 PDF: 50–300 KB',
    metaTitle: 'JEE Main 2027 Photo & Signature Resizer | ExamResizer',
    metaDescription: 'Resize JEE Main 2027 photo (10–200 KB JPG), signature (10–100 KB JPG) and Class 10 PDF (50–300 KB). Live photo guide, private and free.',
    source: {
      label: 'NTA JEE (Main) 2027 Information Bulletin — Step 2',
      href: 'https://cdnbbsr.s3waas.gov.in/s3f8e59f4b2fe7c5705bf878bbd494ccdf/uploads/2026/10/202610241890224107.pdf#page=9',
      checked: '23 December 2026',
    },
    intro: 'Prepare three separate uploads and capture a live photo directly on the NTA form. Photo: 10–200 KB JPG/JPEG, signature: 10–100 KB JPG/JPEG, Class 10 marksheet or equivalent: 50–300 KB PDF. Processing is private in your browser. लाइव फोटो NTA के आवेदन फ़ॉर्म में लें। पासपोर्ट फोटो अलग से तैयार करें।',
    usageSteps: [
      'Prepare your clear colour passport photo on a white background, with 80% face visible including ears and no mask.',
      'Resize your photo and signature separately using the matching slots. Prepare your Class 10 PDF in its own slot.',
      'Capture the separate live photo on the official NTA form using its webcam or mobile QR workflow.',
      'Download and review all files. Recheck the live NTA portal before submitting.',
    ],
    limitations: 'NTA does not state exact photo or signature pixels or DPI for this upload step. The crop dimensions are optional tool suggestions. This site cannot capture or submit the official live photo.',
    rejectionReasons: [
      'Trying to use a prepared passport JPG in place of the separate live capture on the NTA form.',
      'Photo without a white background, sufficient face coverage or visible ears.',
      'Photo outside 10–200 KB or signature outside 10–100 KB.',
      'Missing Class 10 marksheet or equivalent certificate, or an illegible PDF outside 50–300 KB.',
    ],
    faqs: [
      { q: 'Does JEE Main 2027 need two photographs?', a: 'Yes. NTA requires a live capture on the application form and a separate recent colour passport JPG/JPEG of 10–200 KB. Use a white background, good lighting and 80% face visibility including ears.' },
      { q: 'What is the JEE Main 2027 signature size?', a: 'The NTA bulletin specifies clearly legible JPG/JPEG between 10 KB and 100 KB. The suggested crop is not an NTA-mandated pixel size or DPI.' },
      { q: 'Is the Class 10 PDF required?', a: 'Yes. Prepare a clear scanned Class 10 or equivalent certificate or marksheet PDF of 50–300 KB.' },
      { q: 'JEE Main 2027 में फोटो और हस्ताक्षर का आकार कितना होना चाहिए?', a: 'पासपोर्ट फोटो 10–200 KB JPG/JPEG, हस्ताक्षर 10–100 KB JPG/JPEG और कक्षा 10 का PDF 50–300 KB होना चाहिए। लाइव फोटो NTA फ़ॉर्म में अलग से लें।' },
    ],
    relatedSlugs: ['neet-jee-photo-resizer', 'cuet-ugc-net-photo-resizer', 'neet-photo-resizer', 'gate-photo-resizer', 'compress-pdf-to-300kb'],
  },
  {
    slug: 'cuet-pg-photo-signature-resizer',
    kind: 'exam',
    examId: 'cuet_pg_2027',
    primaryExamId: 'cuet_pg_2027',
    focusDocumentKey: 'photo',
    h1: 'CUET PG 2027 Photo & Signature Resizer',
    heroSpecPill: 'Photo 10–200 KB JPG • Live photo required • Signature 15–25 KB safe target • Applicable PDFs 50–300 KB',
    metaTitle: 'CUET PG 2027 Photo & Signature Size Resizer | 10–200 KB',
    metaDescription: 'Resize CUET PG 2027 photo 10–200 KB and candidate signature to a safe 15–25 KB JPG. Separate live photo guide and applicable disability PDFs 50–300 KB.',
    source: {
      label: 'Official NTA CUET (PG) 2027 Information Bulletin — Step 2 (PDF pages 7–8)',
      href: 'https://examination.nta.gov.in/uploads/CUET_PG_Information_Bulletin_db3ff863f3.pdf#page=7',
      checked: '1 January 2027',
    },
    intro: 'Prepare CUET PG 2027 application images with this free, private browser image resizer. The 21 December 2026 NTA notice lists the regular submission deadline as 11 January 2027, 11:50 PM IST; check the latest official notice for any extension. The candidate’s recent passport JPG/JPEG (10–200 KB) is separate from live capture on NTA’s application. Candidate signature is 10–50 KB in Step 2 and the candidate table; a later tutorial says 4–30 KB, so this tool uses an overlap target of 15–25 KB. फोटो और हस्ताक्षर अलग से तैयार करें और लाइव फोटो NTA फॉर्म में लें।',
    usageSteps: [
      'Prepare a recent colour passport photo on white background, with 80% face visibility including ears and no mask. Use the 10–200 KB photo slot.',
      'Resize your own signature to the overlap target of 15–25 KB JPG/JPEG and check legibility.',
      'If applicable, prepare the Disability/UDID or physical limitation to write certificate in its own 50–300 KB PDF slot.',
      'Capture the separate live photo directly on the NTA form via camera/webcam or the form’s QR mobile option. Check the current portal instructions before submission.',
    ],
    limitations: 'Step 2 (PDF page 7) and the candidate upload table (page 84) list 10–50 KB for candidate signatures. The tutorial (page 71) lists 4–30 KB, and the separate scribe-signature field in the table also lists 4–30 KB. The overlap target is intended for the candidate; the live official form takes precedence. The bulletin does not specify an exact mandatory photo/signature pixel size or DPI in Step 2, and it does not list a universal Class 10 PDF upload for CUET PG. This page does not capture or submit NTA’s live photo.',
    rejectionReasons: [
      'Replacing the required live photo with a pre-existing uploaded file.',
      'Unclear or wrongly sized photo, non-white background, or insufficient face visibility.',
      'Candidate signature outside the current portal’s required range or illegible signature.',
      'Applicable disability or writing-limitation PDF outside 50–300 KB or unreadable.',
    ],
    faqs: [
      { q: 'What is the CUET PG 2027 photo size?', a: 'The scanned passport JPG/JPEG should be 10–200 KB, colour, white background, 80% face visible including ears, without a mask. A separate live photo is also required on the NTA application form.' },
      { q: 'Is CUET PG 2027 signature size 10–50 KB or 4–30 KB?', a: 'The main instructions and candidate upload table say 10–50 KB; the tutorial says 4–30 KB. A 15–25 KB JPG/JPEG is inside both ranges. Follow the specific live candidate form if it differs.' },
      { q: 'Can I use a phone for the CUET PG live photo?', a: 'Yes. The official form can use a webcam or camera; if unavailable, its QR code can be scanned with a mobile or tablet. This resizer only prepares the separate upload.' },
      { q: 'Is a Class 10 marksheet PDF universally required for CUET PG?', a: 'The 2027 Step 2 upload instructions do not specify a universal Class 10 PDF. They specify applicable Disability/UDID and physical limitation to write certificates at 50–300 KB. Check your own live application for applicable documents.' },
      { q: 'My CUET PG signature is rejected because of file size; what should I check?', a: 'Choose the candidate signature slot, not the photo or scribe field. Check the actual saved JPG/JPEG file size, aiming for 15–25 KB to fit both published ranges. Inspect the result for readable handwriting and follow the current candidate slot if its limits differ.' },
      { q: 'CUET PG 2027 में फोटो और हस्ताक्षर का आकार क्या है?', a: 'पासपोर्ट फोटो 10–200 KB JPG/JPEG और हस्ताक्षर का सुरक्षित लक्ष्य 15–25 KB JPG/JPEG है। NTA फॉर्म में अलग से लाइव फोटो लें। लागू होने पर दिव्यांगता/UDID या लिखने की कठिनाई का प्रमाणपत्र PDF 50–300 KB रखें।' },
    ],
    relatedSlugs: ['cuet-ugc-net-photo-resizer', 'jee-main-photo-resizer', 'neet-photo-resizer', 'gate-photo-resizer', 'all-government-exams', 'compress-pdf-to-300kb', 'image-compressor'],
  },
  {
    slug: 'cuet-ugc-net-photo-resizer',
    kind: 'exam',
    examId: 'nta_jee_cuet_net',
    primaryExamId: 'nta_jee_cuet_net',
    focusDocumentKey: 'photo',
    h1: 'CUET UG & UGC NET Photo Resizer (NTA)',
    heroSpecPill: 'Photo: 10–200 KB • Sign: 4–50 KB preset • Certificates: 50–300 KB PDF',
    metaTitle: 'CUET UG & UGC NET Photo & Signature Resizer (NTA)',
    metaDescription:
      'Resize CUET UG and UGC NET photos (10–200 KB), signatures (4–50 KB preset) and Category/PwBD PDFs (50–300 KB) cleanly in browser.',
    intro: 'This is a shared CUET UG / UGC NET preparation tool, not the verified CUET PG 2027 preset. Check each exam’s current official requirements: Class 10 PDFs and other optional supporting files are not universally mandatory.',
    rejectionReasons: [
      'Spectacles causing flash glare over the eyes in NTA photo screening.',
      'Signature outside the size limit for your specific CUET UG or UGC NET application.',
      'Preparing an optional certificate not requested by your current exam or using the wrong file-size limit.',
    ],
    faqs: [
      {
        q: 'Can I wear spectacles in my passport photo?',
        a: 'Only if you use glasses regularly and there is zero flash glare hiding your eyes. Removing glasses during capture is safest.',
      },
      {
        q: 'What suggested crop is used for CUET UG photos?',
        a: 'This shared tool suggests a 350×450 px crop and 10–200 KB; confirm your specific CUET UG or UGC NET notice.',
      },
      {
        q: 'What signature range does this shared preset use?',
        a: 'This shared preset targets 4–50 KB. Check the current individual exam notice before submitting.',
      },
    ],
    relatedSlugs: [
      'cuet-pg-photo-signature-resizer',
      'neet-jee-photo-resizer',
      'jee-main-photo-resizer',
      'neet-photo-resizer',
      'gate-photo-resizer',
      'compress-pdf-to-300kb',
    ],
  },
  {
    slug: 'ibps-po-thumb-resizer',
    kind: 'exam',
    searchName: 'IBPS PO',
    examId: 'banking_ibps_sbi',
    focusDocumentKey: 'left_thumb',
    h1: 'IBPS PO Left Thumb, Photo & Declaration Resizer (200 DPI)',
    heroSpecPill: 'Left Thumb: 240×240 px (20–50 KB, 200 DPI) • Photo: 200×230 px • Decl: 800×400 px',
    metaTitle: 'IBPS PO Left Thumb Resizer (240×240 px, 20–50 KB, 200 DPI) + Declaration',
    metaDescription:
      'Resize IBPS PO & Clerk Left Thumb Impression to exact 240x240 px (3x3 cm, 20–50 KB, 200 DPI), plus Photo, Signature, Declaration and 10th PDF.',
    rejectionReasons: [
      'Blurred or over-inked thumbprint ridges without clear whorl/loop visibility.',
      'Dimensions not locked to exact 240×240 px (3×3 cm square) at 200 DPI.',
      'Uploading right thumb instead of left thumb (unless left thumb is unavailable per notice).',
    ],
    faqs: [
      {
        q: 'What are the exact IBPS PO Left Thumb Impression specs?',
        a: '240×240 px (3×3 cm), 20–50 KB JPG at 200 DPI using black or blue ink stamp pad on white paper.',
      },
      {
        q: 'Can I also resize my IBPS Handwritten Declaration on this page?',
        a: 'Yes. Scroll right below the Left Thumb card to resize your 800×400 px (50–100 KB, 200 DPI) Handwritten Declaration, Photo, Signature, and 10th PDF.',
      },
      {
        q: 'Why does IBPS require 200 DPI in the image header?',
        a: 'IBPS upload validators inspect JFIF DPI metadata alongside pixel dimensions. ExamResizer patches 200 DPI directly into the JPG header.',
      },
    ],
    relatedSlugs: [
      'banking-exam-resizer',
      'compress-image-to-50kb',
      'compress-image-to-20kb',
      'compress-pdf-to-300kb',
    ],
  },
  {
    slug: 'up-police-signature-resizer',
    kind: 'exam',
    examId: 'up_police',
    primaryExamId: 'up_police',
    focusDocumentKey: 'signature',
    h1: 'UP Police Constable Signature Resizer (2026 Recruitment)',
    heroSpecPill: '2026 Notice Updated • Signature 30–50 KB (140×60 px JPG)',
    metaTitle: 'UP Police Constable Signature Resizer 2026 (30–50 KB, 140×60 px JPG) | ExamResizer',
    metaDescription:
      'Prepare your UP Police Constable 2026 black-ink signature to the official 30–50 KB, 140×60 px JPG notice. Live Photo is captured on the portal; a 5–20 KB fallback is available if prompted. Process files locally in your browser.',
    rejectionReasons: [
      'Using blue ink or block letters instead of a running signature in black ink on white paper.',
      'Submitting a signature outside the 30–50 KB JPG range or 140×60 pixel dimensions in the 2026 notice.',
      'Trying to upload a static photo instead of taking the required real-time photo in the application.',
      'Uploading a certificate as a PDF when it is available through DigiLocker; fallback PDFs must be under 300 KB.',
      'Relying on a different size from a past recruitment cycle without checking the current portal prompt.',
    ],
    faqs: [
      {
        q: 'What is the UP Police Constable 2026 signature size in KB and pixels?',
        a: 'The official 2026 notice specifies a 30–50 KB JPG signature at 140×60 pixels, written in black ink on white paper.',
      },
      {
        q: 'What if the UPPRPB portal asks for a signature under 20 KB?',
        a: 'The signature card includes a one-tap 5–20 KB Portal Fallback option. Follow the live prompt shown for your application; we have not independently verified portal validation limits.',
      },
      {
        q: 'Do I need to upload a passport photo for UP Police Constable 2026?',
        a: 'No. The 2026 notice calls for a real-time photo captured in the application using a webcam or another device; a static passport photo upload is not specified.',
      },
      {
        q: 'Are my signature and documents uploaded to a server?',
        a: 'No. ExamResizer processes selected signatures and documents locally in your browser; it does not upload them to an ExamResizer server.',
      },
    ],
    relatedSlugs: [
      'compress-image-to-20kb',
      'compress-pdf-to-300kb',
      'ssc-photo-signature-resizer',
      'all-government-exams',
    ],
  },
  {
    slug: 'afcat-photo-resizer',
    kind: 'exam',
    examId: 'afcat',
    primaryExamId: 'afcat',
    focusDocumentKey: 'photo',
    h1: 'AFCAT (01/2027) Photo, Signature & Thumb Resizer',
    heroSpecPill: 'Photo: 100–200 KB • Signature: 80–150 KB • Thumb: 50–100 KB (Male Left / Female Right)',
    metaTitle: 'AFCAT Photo Resizer (100–200 KB), Signature (80–150 KB) & Thumb Tool',
    metaDescription:
      'Meet updated AFCAT 01/2027 minimum KB limits: Photo 100–200 KB, Signature 80–150 KB, and Thumb Impression 50–100 KB without losing image clarity.',
    rejectionReasons: [
      'Photo falling below the updated 100 KB minimum limit (older 10–50 KB photos are rejected).',
      'Signature failing the strict 80 KB minimum requirement on the AFCAT portal.',
      'Female candidates uploading Left Thumb instead of Right Thumb (or Male candidates uploading Right Thumb).',
    ],
    faqs: [
      {
        q: 'Why does AFCAT reject my crisp signature JPG?',
        a: 'AFCAT 01/2027 requires signatures to be at least 80 KB (80–150 KB). Most clean signatures compress to ~25 KB; ExamResizer pads the JFIF comment segment cleanly above 80 KB without blurring.',
      },
      {
        q: 'Which thumb impression is required for AFCAT?',
        a: 'Male candidates must upload Left Thumb Impression; Female candidates must upload Right Thumb Impression (50–100 KB JPG).',
      },
      {
        q: 'Is live camera photo capture also needed for AFCAT?',
        a: 'Yes. Along with uploading your 100–200 KB passport photo, AFCAT requires a live camera capture on the portal.',
      },
    ],
    relatedSlugs: [
      'nda-photo-signature-resizer',
      'upsc-photo-resizer',
      'banking-exam-resizer',
      'all-government-exams',
    ],
  },

  // ---- KB UTILITY LANDING PAGES ----
  {
    slug: 'compress-image-to-50kb',
    kind: 'kb_image',
    minKB: 20,
    maxKB: 50,
    h1: 'Compress Image to 50KB Online',
    heroSpecPill: '20–50 KB JPG preset • Adjustable file size, pixels & DPI',
    metaTitle: 'Compress Image to 50KB Online Free | Photo Resizer',
    metaDescription: 'Resize a photo to 50 KB or a 20–50 KB JPG range. Set optional pixels and DPI, check the preview, and download privately in your browser.',
    intro: 'Reduce a photo or document image to a 50 KB maximum. Start with the 20–50 KB preset if both limits are required; for example, the tool can prepare a photo for a form specifying that range. If the form only requires a maximum, clear Min KB.',
    usageSteps: [
      'Select a clear JPG, PNG, WebP or HEIC photo. Make sure the framing and background already match the form requirements.',
      'Keep Max KB at 50 and Min KB at 20 if the form requires 20–50 KB. Enter both destination pixel dimensions and optional DPI if specified.',
      'Convert to JPG and inspect the size, dimensions and visible detail on the preview. Download the accepted result; if it exceeds the limit, try permitted smaller dimensions.',
      'फोटो 50 KB कैसे करें: फोटो चुनें, Max KB में 50 रखें और जरूरत होने पर Min KB में 20 रखें। Convert करने के बाद JPG का साइज व फोटो की क्वालिटी जांचें।',
    ],
    limitations: 'A 50 KB cap is not the same as exactly 50 KB; the output may be smaller or, for complex inputs at fixed dimensions, exceed the target. The white background fills transparency, not the background of an existing portrait.',
    rejectionReasons: [
      'Submitting an image under 20 KB when a 20 KB minimum applies, or over the receiving form’s maximum.',
      'Using incorrect dimensions or relying on a DPI setting to improve image resolution.',
      'Submitting an unsupported format or cropped, unreadable photograph.',
    ],
    faqs: [
      { q: 'How do I resize a photo to 20–50 KB?', a: 'Choose your image, keep Min KB 20 and Max KB 50, enter any required pixels and DPI, then convert to JPG. Review the result before downloading.' },
      { q: 'How do I compress an image to less than 50 KB?', a: 'Keep Max KB at 50 and clear Min KB if your form has no minimum. A smaller readable image is acceptable for a maximum-only limit if the rest of the form specification matches.' },
      { q: 'Can I convert an iPhone HEIC photo to JPG at 50 KB?', a: 'The tool attempts HEIC/HEIF decoding in the browser and outputs JPG. If your file cannot be decoded, export it as JPG first and then resize it.' },
      { q: 'Can I set 200×230 pixels while targeting 50 KB?', a: 'Yes. Enter width 200 and height 230 if those dimensions are specified by the receiving form; use the linked banking exam guide for its listed presets.' },
      { q: '50 KB की फोटो कैसे बनाएं?', a: 'Max KB में 50 डालें, फॉर्म में दिया गया pixel size जरूरत के अनुसार चुनें, और Convert दबाएं। डाउनलोड से पहले साइज व चेहरे की स्पष्टता देखें।' },
    ],
    relatedSlugs: ['compress-image-to-20kb', 'resize-image-to-100kb', 'image-compressor', 'banking-exam-resizer', 'barc-photo-signature-resizer', 'passport-size-photo-maker'],
  },
  {
    slug: 'compress-pdf-to-300kb',
    kind: 'kb_pdf_compress',
    minKB: 50,
    maxKB: 300,
    h1: 'Compress PDF to 300KB Online (50–300 KB Exact)',
    heroSpecPill: 'Target: 50–300 KB • Unlocks Password PDFs • Keeps Readable Clarity',
    metaTitle: 'Compress PDF to 300KB Online Free | ExamResizer',
    metaDescription:
      'Compress a PDF to a 300 KB maximum and download it in one click. Free, ad-free processing runs in your browser with zero server uploads or waiting.',
    rejectionReasons: [
      'Over-compressing a 1-page certificate below the 50 KB minimum required by UPSC and NTA.',
      'Uploading password-protected e-Aadhaar or DigiLocker PDFs directly.',
      'Including too many high-DPI pages in a single PDF beyond 300 KB.',
    ],
    faqs: [
      {
        q: 'Why is 50–300 KB the standard PDF range for Indian exam portals?',
        a: 'UPSC, NEET UG, JEE Main, CUET, IBPS, and most State PSCs require certificate PDFs under 300 KB (and UPSC/NTA reject PDFs under 50 KB).',
      },
      {
        q: 'What if my PDF is password-protected like e-Aadhaar?',
        a: 'If an encrypted PDF is detected, ExamResizer prompts for its password so you can unlock and compress it safely inside your browser.',
      },
      {
        q: 'Will my PDF stay readable after compression?',
        a: 'Yes. Our engine steps down DPI/quality gradually starting from 150 DPI and stops as soon as the PDF fits inside your target KB window.',
      },
    ],
    relatedSlugs: [
      'photo-to-pdf-under-300kb',
      'upsc-photo-resizer',
      'neet-photo-resizer',
      'up-police-signature-resizer',
    ],
  },
  {
    slug: 'photo-to-pdf-under-300kb',
    kind: 'kb_image_to_pdf',
    minKB: 50,
    maxKB: 300,
    h1: 'Convert Photo to A4 PDF Under 300KB',
    heroSpecPill: 'A4 Page Fit (595×842 pt) • 50–300 KB Target • Multi-Page Support',
    metaTitle: 'Photo to PDF Under 300KB (A4 Size for UPSC, SSC, NEET, State Forms)',
    metaDescription:
      'Convert mobile photos of marksheets, Aadhaar, caste or domicile certificates into a clean A4 PDF between 50–300 KB locally in your browser.',
    rejectionReasons: [
      'Converting raw phone camera photos into 4 MB non-A4 PDFs that fail portal upload.',
      'Front and back sides of Aadhaar/marksheet uploaded separately instead of 1 multi-page PDF.',
      'Spaces or special characters in PDF filenames causing portal errors.',
    ],
    faqs: [
      {
        q: 'Can I combine front and back photos of my ID or marksheet into one PDF?',
        a: 'Yes. Select multiple photos (JPG, PNG, WebP, or HEIC), reorder them with the up/down arrows, and export a single A4 PDF under 300 KB.',
      },
      {
        q: 'Does it automatically fit my phone photos to A4 size?',
        a: 'Yes. Every image is fitted cleanly onto standard A4 pages (595.28 × 841.89 pt) with white margins and preserved aspect ratio.',
      },
      {
        q: 'Are spaces removed from the output PDF filename?',
        a: 'Yes. Filenames are sanitized to alphanumeric characters and underscores only, matching Indian exam portal requirements.',
      },
    ],
    relatedSlugs: [
      'compress-pdf-to-300kb',
      'upsc-photo-resizer',
      'neet-jee-photo-resizer',
      'compress-image-to-50kb',
    ],
  },
  {
    slug: 'compress-pdf-to-200kb',
    kind: 'kb_pdf_compress',
    maxKB: 200,
    h1: 'Compress PDF to 200KB Online',
    heroSpecPill: 'Maximum: 200 KB PDF • Processed locally in your browser',
    metaTitle: 'Compress PDF to 200KB Online Free | ExamResizer',
    metaDescription:
      'Compress a PDF to a 200 KB maximum and download it in one click. Free, ad-free processing runs in your browser with zero server uploads or waiting.',
    intro:
      'Set a 200 KB maximum for a PDF and process it in your browser. The tool reports when the source document cannot be reduced to the requested limit.',
    usageSteps: [
      'Select or drop the PDF you want to compress.',
      'The maximum size is prefilled at 200 KB; adjust the limit if your destination form asks for another value.',
      'Start compression, then check the output size and readability before saving or uploading it.',
    ],
    limitations:
      'The result depends on the PDF content, page count, and scan quality. Compression may rasterize pages and reduce image clarity; a file may remain above the limit if it cannot be reduced further.',
    rejectionReasons: [
      'Assuming every scanned or multi-page PDF can be reduced below 200 KB.',
      'Using a compressed scan without checking that small text and signatures remain readable.',
      'Uploading a PDF without checking the destination form’s own size and page requirements.',
    ],
    faqs: [
      {
        q: 'Can this tool always make a PDF smaller than 200 KB?',
        a: 'No. The result depends on the original PDF, its page count, and its images. The tool reports when it cannot reach the requested maximum.',
      },
      {
        q: 'How can I reduce a PDF below 200 KB for an online application?',
        a: 'Open the PDF compressor, select the file, set the maximum to 200 KB or slightly lower if the portal says strictly below 200 KB, then inspect the saved file’s size, page count and legibility. If the tool reports the limit was not reached, use a clearer source scan or follow the form’s allowed alternatives.',
      },
      {
        q: 'Will PDF compression affect selectable text?',
        a: 'This compressor rasterizes pages to reduce file size, so text may no longer be selectable. Review the saved result before using it.',
      },
      {
        q: 'Are my PDF files uploaded for compression?',
        a: 'No. The tool processes the selected document in your browser.',
      },
    ],
    relatedSlugs: ['compress-pdf-to-100kb', 'compress-pdf-to-300kb', 'photo-to-pdf-under-300kb', 'jkssb-si-signature-resizer', 'jkssb-constable-signature-resizer'],
  },
  {
    slug: 'compress-pdf-to-100kb',
    kind: 'kb_pdf_compress',
    maxKB: 100,
    h1: 'Compress PDF to 100KB Online',
    heroSpecPill: 'Maximum: 100 KB PDF • Processed locally in your browser',
    metaTitle: 'Compress PDF to 100KB Online Free | ExamResizer',
    metaDescription:
      'Compress a PDF to a 100 KB maximum and download it in one click. Free, ad-free processing runs in your browser with zero server uploads or waiting.',
    intro:
      'Use the prefilled 100 KB maximum when a form sets a tight PDF limit. Check the output carefully, especially for scanned documents and multi-page files.',
    usageSteps: [
      'Select or drop the PDF you want to compress.',
      'Confirm the maximum size is set to 100 KB and enter a password if the selected PDF requires one.',
      'Start compression, then review the reported output size and page readability before saving.',
    ],
    limitations:
      'A 100 KB limit may be too small for some documents. Compression can reduce image clarity and rasterize pages; the tool may report that the requested limit was not reached.',
    rejectionReasons: [
      'Expecting a detailed scan or long PDF to fit under 100 KB without image quality loss.',
      'Not checking that reduced text remains readable at normal viewing size.',
      'Ignoring a warning that the compressed output is still over the requested limit.',
    ],
    faqs: [
      {
        q: 'Will every PDF compress to 100 KB?',
        a: 'No. Some PDFs contain too many pages or detailed scans to reach 100 KB. The compressor reports when it cannot reach the requested maximum.',
      },
      {
        q: 'How can I reduce a PDF below 100 KB for an online application?',
        a: 'Open the PDF compressor, select the file, set the maximum to 100 KB or slightly lower if the portal says strictly below 100 KB, then inspect the saved file’s size, page count and legibility. If the tool reports the limit was not reached, use a clearer source scan or follow the form’s allowed alternatives.',
      },
      {
        q: 'Does compressing a PDF to 100 KB preserve its original quality?',
        a: 'Not always. Reducing a PDF this much can lower scan clarity, and this compressor rasterizes pages. Check that all text remains legible.',
      },
      {
        q: 'Can I use this for password-protected PDFs?',
        a: 'Yes. If a selected PDF requires a password, enter it when the tool prompts you.',
      },
    ],
    relatedSlugs: ['compress-pdf-to-200kb', 'compress-pdf-to-300kb', 'photo-to-pdf-under-300kb', 'all-government-exams'],
  },
  {
    slug: 'signature-resizer',
    kind: 'kb_image',
    minKB: 10,
    maxKB: 20,
    h1: 'Signature Resizer: Resize Signatures to 10–20 KB',
    heroSpecPill: 'Signature JPG: 10–20 KB â€¢ Optional pixel dimensions',
    metaTitle: 'Signature Resizer: 10–20 KB JPG and Custom Pixels | ExamResizer',
    metaDescription:
      'Resize a signature image to a 10–20 KB JPG in your browser. Enter custom pixel dimensions such as 140×60 when required by your application form.',
    intro:
      'Prepare a signature image with a 10–20 KB target and optional pixel dimensions. Requirements vary by form, so use the dimensions and file limits specified by your destination.',
    usageSteps: [
      'Select a clear signature image with enough space around the ink.',
      'The tool is set to 10–20 KB. If your form specifies 140×60 pixels, enter 140 for Width and 60 for Height.',
      'Convert the image and review both the size and legibility before downloading.',
    ],
    limitations:
      'A size target does not determine the correct signature dimensions for every form. Resizing or compression can affect legibility; check your destination’s instructions and inspect the output.',
    rejectionReasons: [
      'Using a pixel size from one form when another form specifies different dimensions.',
      'Cropping too tightly and cutting off part of the signature.',
      'Submitting a file without checking its final dimensions, size, and legibility.',
    ],
    faqs: [
      {
        q: 'How do I resize a signature to 10–20 KB?',
        a: 'Select the image; the tool starts with a 10–20 KB target. Convert it, then check the final size and signature clarity.',
      },
      {
        q: 'Can I resize my signature to 140×60 pixels?',
        a: 'Yes. Enter 140 in the Width field and 60 in the Height field before converting, if those are the dimensions requested by your form.',
      },
      {
        q: 'Does every application require a 140×60 signature?',
        a: 'No. Use the pixel dimensions listed by the specific application form; 140×60 is an optional custom setting here.',
      },
    ],
    relatedSlugs: ['ssc-photo-signature-resizer', 'compress-image-to-20kb', 'compress-image-to-50kb'],
  },
  {
    slug: 'resize-image-to-100kb',
    kind: 'kb_image',
    maxKB: 100,
    h1: 'Resize or Compress Image to 100KB Online',
    heroSpecPill: 'Maximum: 100 KB JPG • Optional pixel and DPI settings',
    metaTitle: 'Resize Image to 100KB Online Free | Compress Photo to 100 KB',
    metaDescription: 'Compress image or photo to a 100 KB maximum JPG, with optional pixel dimensions and DPI. Review the preview and download privately in your browser.',
    intro: 'Reduce a photo, scanned document image or JPG to a maximum of 100 KB. This tool starts with no minimum, so the output does not need to be exactly 100 KB. Set a minimum only if your destination specifies one.',
    usageSteps: [
      'Select one or more JPG, PNG, WebP or HEIC images. For scanned documents, start with a clear image that shows all important text.',
      'Keep Max KB at 100. Enter the required width, height or DPI only when your form specifies them.',
      'Convert to JPG and compare the resulting size, dimensions and readability before downloading. If you need a PDF instead, use the separate 100 KB PDF tool.',
      'फोटो 100 KB कैसे करें: अपनी फोटो चुनें, Max KB में 100 रखें, जरूरत हो तो pixel size सेट करें। Convert दबाएं और डाउनलोड से पहले फाइल का साइज व पठनीयता देखें।',
    ],
    limitations: 'The tool targets a maximum size, but cannot guarantee every image will fit at acceptable quality. If a file remains above 100 KB, choose permitted smaller dimensions or a larger limit if allowed. Do not degrade essential details just to hit a number.',
    rejectionReasons: [
      'Confusing a 100 KB JPG limit with a 100 KB PDF limit.',
      'Checking the file size but ignoring unreadable text or incorrect dimensions.',
      'Setting an unnecessary minimum or assuming the same requirement applies to all fields.',
    ],
    faqs: [
      { q: 'How can I compress a JPG to under 100 KB?', a: 'Choose the image, leave Min KB blank, keep Max KB at 100, and convert. Check the result; if it remains too large, reduce permitted pixel dimensions and retry.' },
      { q: 'Does the tool guarantee an image will be exactly 100 KB?', a: 'No. A readable 80 KB JPG fits a 100 KB maximum when the form has no higher minimum. The actual output depends on source details and selected dimensions.' },
      { q: 'Can I resize an image to 100 KB without uploading it?', a: 'Yes. Select the file locally, use the JPG converter, and download the output. Processing takes place in the browser.' },
      { q: 'Which image formats can I convert?', a: 'The tool accepts JPG, PNG, WebP and supported HEIC files; output is JPG. Inspect the result before submitting.' },
      { q: '100 KB की फोटो का साइज कैसे कम करें?', a: 'फोटो चुनकर Max KB में 100 रखें। JPG बनने पर डाउनलोड से पहले साइज और क्वालिटी जांचें। फॉर्म में PDF मांगी गई हो तो PDF टूल का उपयोग करें।' },
    ],
    relatedSlugs: ['image-compressor', 'compress-image-to-50kb', 'compress-image-to-20kb', 'compress-pdf-to-100kb', 'passport-size-photo-maker'],
  },
  {
    slug: 'image-compressor',
    kind: 'kb_image',
    h1: 'Image Compressor Online',
    heroSpecPill: 'Set a custom KB limit, dimensions, and DPI â€¢ JPG output',
    metaTitle: 'Free Image Compressor in KB (No Upload) | ExamResizer',
    metaDescription:
      'Compress JPG, PNG, WebP or HEIC to your chosen KB limit. Get a one-click download with free, ad-free browser processing and zero server uploads.',
    intro:
      'Use the image converter as a configurable image compressor: choose your own maximum file size and, when needed, enter output dimensions and DPI.',
    usageSteps: [
      'Select one or more supported image files.',
      'Enter the maximum KB size; add width, height, or DPI only when you have a required target.',
      'Convert and inspect the JPG output for size, dimensions, and visible quality.',
    ],
    limitations:
      'Compression results depend on the original image and selected output dimensions. A smaller target can reduce detail, and the tool does not promise an exact file size.',
    rejectionReasons: [
      'Setting a very low size limit without checking text, edges, and fine detail in the output.',
      'Entering dimensions that change the image shape unexpectedly.',
      'Assuming the converted JPG retains the original format or metadata.',
    ],
    faqs: [
      {
        q: 'What formats can I compress with this image compressor?',
        a: 'It accepts JPG, PNG, WebP, and HEIC images and converts them to JPG.',
      },
      {
        q: 'Can I choose my own image size limit?',
        a: 'Yes. Enter a maximum KB target and optional output width, height, or DPI in the tool.',
      },
      {
        q: 'Will compression always reach my chosen size?',
        a: 'No. Results depend on the source image and settings. Review the reported output and use a larger size limit if quality is not acceptable.',
      },
    ],
    relatedSlugs: ['resize-image-to-100kb', 'compress-image-to-50kb', 'compress-image-to-20kb', 'passport-size-photo-maker'],
  },
  {
    slug: 'passport-size-photo-maker',
    kind: 'kb_image',
    h1: 'Passport Size Photo Maker',
    heroSpecPill: 'Set the pixel dimensions and DPI required by your destination',
    metaTitle: 'Passport Size Photo Maker Online | ExamResizer',
    metaDescription:
      'Make a passport-style JPG photo by entering the dimensions and DPI requested by your form. Convert an image locally in your browser and review it before use.',
    intro:
      'Prepare a passport-style photo as a JPG and set its pixel dimensions and DPI in the tool. Requirements vary between forms, so use the values provided by your destination.',
    usageSteps: [
      'Select a clear photo with the framing and background required by the destination form.',
      'Enter the required width, height, and DPI; add a maximum KB size if the form specifies one.',
      'Convert the photo and check its framing, dimensions, file size, and clarity before downloading.',
    ],
    limitations:
      'There is no single pixel size or file limit that applies to every passport-style photo use. Follow the receiving form’s requirements; compression or resizing may affect image quality.',
    rejectionReasons: [
      'Using a familiar passport photo size when the form specifies another size.',
      'Ignoring the required background, crop, or DPI.',
      'Checking only the dimensions and overlooking the form’s maximum file size.',
    ],
    faqs: [
      {
        q: 'What dimensions should I use for a passport size photo?',
        a: 'Requirements vary by application. Enter the pixel width, height, and DPI specified by the form you are submitting.',
      },
      {
        q: 'Can I set a file-size limit for the photo?',
        a: 'Yes. Enter a maximum KB target in the image tool when your form specifies a file-size limit.',
      },
      {
        q: 'Are my photos uploaded to a server?',
        a: 'No. Image conversion and resizing are processed in your browser.',
      },
    ],
    relatedSlugs: ['upsc-photo-resizer', 'neet-photo-resizer', 'image-compressor', 'resize-image-to-100kb'],
  },
];

const PRIMARY_EXAM_SLUG_MAP = new Map<string, string>();
for (const page of SEO_PAGES) {
  if (page.primaryExamId) {
    PRIMARY_EXAM_SLUG_MAP.set(page.primaryExamId, page.slug);
  }
}

const NEW_EXAM_ROOT_SLUGS: Record<string, string> = {
  rrb: 'rrb-ntpc-image-resizer',
  india_post_gds: 'india-post-gds-image-resizer',
  agniveer: 'agniveer-image-resizer',
  crpf: 'crpf-image-resizer',
  ctet: 'ctet-image-resizer',
  delhi_police: 'delhi-police-image-resizer',
  punjab_police: 'punjab-police-image-resizer',
  bihar_police_csbc: 'bihar-police-constable-image-resizer',
  bihar_police_bpssc: 'bihar-police-si-image-resizer',
  psssb_punjab: 'psssb-patwari-clerk-image-resizer',
  rssb_rajasthan: 'rajasthan-patwari-image-resizer',
  upsssc: 'upsssc-pet-image-resizer',
  hssc_haryana: 'hssc-image-resizer',
  bssc_bihar: 'bssc-image-resizer',
  mpesb_vyapam: 'mpesb-image-resizer',
  uppsc: 'uppsc-image-resizer',
  bpsc: 'bpsc-image-resizer',
  ppsc: 'ppsc-image-resizer',
  hpsc: 'hpsc-image-resizer',
  rpsc: 'rpsc-image-resizer',
  mppsc: 'mppsc-image-resizer',
  mpsc: 'mpsc-image-resizer',
  tnpsc: 'tnpsc-image-resizer',
  jpsc: 'jpsc-image-resizer',
  wbcs: 'wbcs-image-resizer',
  gpsc: 'gpsc-image-resizer',
  kpsc: 'kpsc-image-resizer',
};

function documentSpecText(spec: DocumentSpec): string {
  const parts: string[] = [];
  if (spec.sizeKB) {
    const min = spec.sizeKB.min ?? 0;
    const max = spec.sizeKB.max ?? 'no maximum';
    parts.push(`${min}–${max} KB`);
  }
  if (spec.dimensionsPx) parts.push(`${spec.dimensionsPx.width}×${spec.dimensionsPx.height} px`);
  if (spec.physicalSize) parts.push(spec.physicalSize);
  if (spec.pageSize) parts.push(`${spec.pageSize} PDF${spec.dpi ? ` at ${spec.dpi} DPI` : ''}`);
  return parts.join(', ') || 'follow the current portal specification';
}

function makeExamSeoPage(exam: ExamPreset, slug: string): SeoPageConfig {
  const docs = Object.entries(exam.documents);
  const photo = exam.documents.photo ?? docs.find(([, d]) => d.fileType === 'image')?.[1];
  const signature = exam.documents.signature ?? docs.find(([key]) => /sign/i.test(key))?.[1];
  const shortSpecs = docs.slice(0, 3).map(([, d]) => `${d.label}: ${documentSpecText(d)}`).join(' • ');
  const docSummary = docs.map(([, d]) => `${d.label} ${documentSpecText(d)}`).join('; ');
  const captureNotes = docs.filter(([, d]) => d.captureMode !== 'upload').map(([, d]) =>
    d.captureMode === 'live_camera' ? 'live camera capture is required' :
      d.captureMode === 'upload_and_live' ? 'the portal may require live capture for some photo slots' :
        'the portal may use DigiLocker or an uploaded file');
  const specialNotes = docs.filter(([, d]) => d.specialTool).map(([, d]) => d.specialTool!.replace(/_/g, ' '));
  const specialText = specialNotes.length ? ` Includes ${specialNotes.join(', ')} guidance.` : '';
  const captureText = captureNotes.length ? ` Portal note: ${captureNotes.join('; ')}.` : '';
  const h1 = getExamSearchHeading(exam);
  const photoAnswer = photo
    ? `${exam.name} photo requirements in this dataset: ${documentSpecText(photo)}. ${photo.captureMode === 'live_camera' ? 'This photo must be captured live in the official portal or app.' : 'Confirm the current official notice before submitting.'}`
    : `This exam has no separate photo upload slot in the current dataset. Its listed files are ${docSummary}.`;
  const signAnswer = signature
    ? `${exam.name} ${signature.label.toLowerCase()} requirement: ${documentSpecText(signature)}. The page uploader applies the selected document preset locally.`
    : `The current ${exam.name} preset does not list a separate signature image. Check the document table below for its actual upload slots.`;
  const otherDoc = docs.find(([key, d]) => key !== 'photo' && key !== 'signature' && (d.fileType === 'pdf' || d.pageSize));
  const specialAnswer = specialNotes.length
    ? `The ${exam.name} preset includes ${specialNotes.join(', ')}. Use the matching guided tool shown in the document workspace.`
    : captureNotes.length
      ? `${exam.name} rules include ${captureNotes.join('; ')}. File resizing cannot replace a live photo capture when the portal requires one.`
      : otherDoc
        ? `${otherDoc[1].label} is specified as ${documentSpecText(otherDoc[1])}. The workspace shows the available image or PDF processing for that slot.`
        : `The ${exam.name} document slots and their current upload limits are listed in the specification table below.`;
  const ruleMessages = docs.flatMap(([, d]) => d.rules);
  const rejectionReasons = [
    ...new Set([
      ...ruleMessages,
      ...captureNotes.map((note) => `Follow the ${exam.name} portal capture rule: ${note}.`),
      ...docs.filter(([, d]) => d.specialTool).map(([, d]) => `Use the required ${d.specialTool!.replace(/_/g, ' ')} workflow for ${d.label}.`),
      photo ? `Keep the photo inside its ${documentSpecText(photo)} requirement.` : '',
      signature ? `Keep the signature inside its ${documentSpecText(signature)} requirement.` : '',
    ].filter(Boolean)),
  ].slice(0, 6);
  const categoryRelated = EXAMS.filter((candidate) => candidate.id !== exam.id && candidate.category === exam.category);
  const relatedExams = [...categoryRelated, ...EXAMS.filter((candidate) => candidate.id !== exam.id && candidate.category !== exam.category)];
  const relatedSlugs = relatedExams
    .map((candidate) => PRIMARY_EXAM_SLUG_MAP.get(candidate.id))
    .filter((candidate): candidate is string => Boolean(candidate))
    .slice(0, 6);

  return {
    slug,
    kind: 'exam',
    primaryExamId: exam.id,
    examId: exam.id,
    focusDocumentKey: exam.documents.photo ? 'photo' : docs[0]?.[0],
    h1,
    heroSpecPill: shortSpecs || 'Exam document upload specifications',
    metaTitle: getExamSearchTitle(exam),
    metaDescription: getExamSearchDescription(exam),
    intro: `Use this ${exam.name} document resizer for the actual upload slots in its exam preset. The specifications below are read from the current document data; processing runs locally in your browser.${captureText}${specialText}`,
    usageSteps: [
      `Choose the ${exam.name} document slot you need to prepare.`,
      'Upload a file or open the slot’s guided tool, then check the shown size and pixel requirements.',
      'Download the processed file and verify the latest official notification before submitting.',
    ],
    rejectionReasons: rejectionReasons.length ? rejectionReasons : [`Check each ${exam.name} upload against the listed size and dimension requirements.`, 'Use the live capture flow if the official portal requires one.'],
    faqs: [
      { q: `What photo size does ${exam.name} require?`, a: photoAnswer },
      { q: `What signature size does ${exam.name} require?`, a: signAnswer },
      { q: `Does ${exam.name} have a PDF, live photo, or special tool requirement?`, a: specialAnswer },
      { q: `Are ${exam.name} files uploaded to ExamResizer?`, a: 'No. Image and document processing runs in your browser; files are not uploaded to ExamResizer servers.' },
    ],
    relatedSlugs,
  };
}

for (const exam of EXAMS) {
  if (PRIMARY_EXAM_SLUG_MAP.has(exam.id)) continue;
  const slug = NEW_EXAM_ROOT_SLUGS[exam.id];
  if (!slug) throw new Error(`Missing canonical root slug for exam ${exam.id}.`);
  if (SEO_PAGES.some((page) => page.slug === slug)) throw new Error(`Duplicate SEO root slug ${slug}.`);
  PRIMARY_EXAM_SLUG_MAP.set(exam.id, slug);
  SEO_PAGES.push(makeExamSeoPage(exam, slug));
}

// Link new pages to their canonical category peers after every exam has a root mapping.
for (const exam of EXAMS) {
  const slug = PRIMARY_EXAM_SLUG_MAP.get(exam.id);
  const page = slug ? SEO_PAGES.find((candidate) => candidate.slug === slug) : undefined;
  if (!page || NEW_EXAM_ROOT_SLUGS[exam.id] == null) continue;
  const sameCategory = EXAMS.filter((candidate) => candidate.id !== exam.id && candidate.category === exam.category);
  const related = [...sameCategory, ...EXAMS.filter((candidate) => candidate.id !== exam.id && candidate.category !== exam.category)]
    .map((candidate) => PRIMARY_EXAM_SLUG_MAP.get(candidate.id))
    .filter((candidate): candidate is string => Boolean(candidate));
  page.relatedSlugs = related.slice(0, Math.min(6, Math.max(4, sameCategory.length)));
  if (exam.id === 'hssc_haryana') page.relatedSlugs.unshift('image-compressor', 'signature-resizer', 'passport-size-photo-maker', 'compress-pdf-to-100kb');
  if (exam.id === 'agniveer') page.relatedSlugs.unshift('indian-navy-ssc-officer-photo-document-guide');
  if (exam.id === 'upsssc') page.relatedSlugs.unshift('upsssc-assistant-deputy-controller-2027-otr-guide');
}

// Exactly one core canonical page per preset family. Improve existing URLs
// without splitting every photo/signature query into near-identical pages.
for (const exam of EXAMS) {
  const slug = PRIMARY_EXAM_SLUG_MAP.get(exam.id);
  const page = SEO_PAGES.find((candidate) => candidate.slug === slug);
  if (!page) throw new Error(`Missing canonical SEO page for ${exam.id}`);
  if (!['ssc', 'jee_main_2027', 'barc_oces_dgfs_2027', 'rrb_group_d', 'cuet_pg_2027', 'nabard_grade_a', 'nscl_recruitment', 'bank_of_maharashtra_go', 'rcf_recruitment', 'ippb_cyber_security', 'nhpc_recruitment', 'up_police_si_asi', 'icg_ac_2028', 'ladakh_lssssb', 'crpf_paramedical', 'eastern_railway_apprentice', 'tgpsc_technical', 'kea_agriculture', 'oicl_ao', 'jkssb_junior_assistant', 'npcil_maps', 'dsssb', 'hssc_haryana'].includes(exam.id)) {
    page.h1 = getExamSearchHeading(exam);
    page.metaTitle = getExamSearchTitle(exam);
    page.metaDescription = getExamSearchDescription(exam);
  }
}

export function getCanonicalSlugForPage(page: SeoPageConfig): string {
  if (page.selfCanonical || page.kind !== 'exam' || !page.examId) return page.slug;
  return PRIMARY_EXAM_SLUG_MAP.get(page.examId) ?? page.slug;
}

export function getPageExamPreset(page: SeoPageConfig, exam: ExamPreset): ExamPreset {
  if (!page.documentKeys) return exam;
  return {
    ...exam,
    name: page.searchName ? `${page.searchName} (${exam.id === 'upsc' ? 'UPSC' : exam.name})` : exam.name,
    documents: Object.fromEntries(page.documentKeys.map((key) => {
      const spec = exam.documents[key];
      if (!spec) throw new Error(`Unknown document ${key} on ${page.slug}`);
      return [key, spec];
    })),
  };
}

export const SEO_PAGE_MAP = new Map<string, SeoPageConfig>(SEO_PAGES.map((page) => [page.slug, page]));

export function getSeoPageBySlug(slug: string): SeoPageConfig | undefined {
  return SEO_PAGE_MAP.get(slug.trim().toLowerCase());
}

export function getAllSeoSlugs(): string[] {
  return SEO_PAGES.map((p) => p.slug);
}

export function getSitelinkHubs(): SeoPageConfig[] {
  return SEO_PAGES.filter((p) => p.isSitelinkHub);
}

export function getPrimaryRootSlugForExam(examId: string): string | undefined {
  return PRIMARY_EXAM_SLUG_MAP.get(examId);
}

/** The sole indexed root-level URL assigned to an exam record. */
export function getCanonicalPathForExam(examId: string): string {
  const rootSlug = PRIMARY_EXAM_SLUG_MAP.get(examId);
  if (rootSlug) return `/${rootSlug}`;
  const exam = getExamById(examId);
  return exam ? `/${exam.slug}` : '/all-government-exams';
}

/** Backwards-compatible name used by existing app links. */
export const getCanonicalExamHref = getCanonicalPathForExam;

/** Keep full SEO articles on the server; pass only canonical destinations to the search UI. */
export function getExamCanonicalHrefs(): Record<string, string> {
  return Object.fromEntries(EXAMS.map((exam) => [exam.id, getCanonicalPathForExam(exam.id)]));
}

/** Direct visitors to the real document slot they searched for, without creating duplicate pages. */
export function getExamSearchHref(examId: string, query: string): string {
  return getSearchHref(examId, query, getCanonicalPathForExam(examId));
}
