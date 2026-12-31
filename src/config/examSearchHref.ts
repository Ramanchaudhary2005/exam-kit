import { getExamById, normalizeGroupDQuery, normalizeCuetPgQuery, normalizeNewRecruitmentQuery } from '@/data/searchIndex';
import { isCdsQuery, getDocumentAnchor } from '@/config/examSearchIntent';

/** Direct visitors to the real document slot they searched for, without creating duplicate pages. */
export function getSearchHref(examId: string, query: string, canonicalHref: string): string {
  const isCds = examId === 'upsc' && isCdsQuery(query);
  const href = isCds ? '/cds-photo-signature-resizer' : canonicalHref;
  const exam = getExamById(examId);
  if (!exam) return href;
  const intentQuery = examId === 'rrb_group_d' ? normalizeGroupDQuery(query) : examId === 'cuet_pg_2027' ? normalizeCuetPgQuery(query) : normalizeNewRecruitmentQuery(query);
  const signature = /\b(sign|signature)\b/i.test(intentQuery);
  const photo = /\b(photo|photograph|image|postcard)\b/i.test(intentQuery);
  if (signature && photo) return href;
  const key = signature
    ? Object.keys(exam.documents).find((key) => key.startsWith('signature'))
    : photo
      ? Object.keys(exam.documents).find((key) => key === 'photo' || key === 'postcard_photo')
      : undefined;
  const actualKey = key ?? ((signature || photo) && exam.documents.combined_template ? 'combined_template' : undefined);
  return actualKey ? `${href}#${getDocumentAnchor(actualKey)}` : href;
}
