import raw from './exams.json';
import type { DocumentSpec, ExamPreset, ExamsDataset } from '../types/contract';

export const DATASET = raw as unknown as ExamsDataset;
export const EXAMS: ExamPreset[] = DATASET.exams;

/** Transliterate only explicit Group D/Level 1 exam queries and their tool intent. */
export function normalizeGroupDQuery(query: string): string {
  if (!/(?:ग्रुप|समूह)[\s-]*डी|(?:लेवल|स्तर)[\s-]*[1१]/u.test(query)) return query;
  return query
    .replace(/(?:आर[\s-]*आर[\s-]*बी|आरआरबी)/gu, ' RRB ')
    .replace(/रेलवे/gu, ' Railway ')
    .replace(/(?:ग्रुप|समूह)[\s-]*डी/gu, ' Group D ')
    .replace(/(?:लेवल|स्तर)[\s-]*[1१]/gu, ' Level 1 ')
    .replace(/हस्ताक्षर|सिग्नेचर/gu, ' signature ')
    .replace(/फोटो|फ़ोटो|इमेज|चित्र/gu, ' photo ');
}

/** Transliterate explicit CUET PG queries without changing other exam families. */
export function normalizeCuetPgQuery(query: string): string {
  if (!/(?:सी[\s-]*यू[\s-]*ई[\s-]*टी|सीयूईटी)[\s()-]*पी[\s-]*जी|\bCUET[\s()-]*PG\b/iu.test(query)) return query;
  return query
    .replace(/(?:सी[\s-]*यू[\s-]*ई[\s-]*टी|सीयूईटी)[\s()-]*पी[\s-]*जी/gu, ' CUET PG ')
    .replace(/हस्ताक्षर|सिग्नेचर/gu, ' signature ')
    .replace(/फोटो|फ़ोटो|इमेज|चित्र/gu, ' photo ')
    .replace(/[०-९]/gu, (digit) => String('०१२३४५६७८९'.indexOf(digit)));
}

/** Scope Hindi transliteration to the newly verified recruitment names. */
export function normalizeNewRecruitmentQuery(query: string): string {
  let result = query;
  result = result.replace(/(?:जेकेएसएसबी|जे\s*के\s*एस\s*एस\s*बी)\s*(?:जूनियर\s*(?:सेक्रेटेरिएट\s*)?(?:असिस्टेंट|सहायक)|कनिष्ठ\s*सहायक)/gu, " JKSSB Junior Assistant ");
  result = result.replace(/(?:एनपीसीआईएल|एन\s*पी\s*सी\s*आई\s*एल)(?:\s*(?:मैप्स|एमएपीएस|मद्रास))?/gu, " NPCIL MAPS ");
  result = result.replace(/(?:डीएसएसएसबी|डी\s*एस\s*एस\s*एस\s*बी)/gu, " DSSSB ");
  result = result.replace(/(?:ओआईसीएल|ओ\s*आई\s*सी\s*एल)\s*(?:एओ|ए\s*ओ)/gu, " OICL AO ");
  result = result.replace(/(?:जेकेएसएसबी|जे\s*के\s*एस\s*एस\s*बी|जेके\s*पुलिस)\s*(?:पुलिस\s*)?(?:कांस्टेबल|कॉन्स्टेबल|कांस्टेबिल|सिपाही)/gu, " JKSSB Constable ");
  result = result.replace(/(?:यूपी|उत्तर\s*प्रदेश)\s*पुलिस\s*(?:सिविल\s*एसआई|एसआई\s*सिविल|दरोगा)/gu, " UP Police Civil SI ");
  result = result.replace(/(?:यूआईआईसी|यू\s*आई\s*आई\s*सी)\s*(?:असिस्टेंट|सहायक)/gu, " UIIC Assistant ");
  result = result.replace(/(?:मद्रास|चेन्नई)\s*(?:हाई\s*कोर्ट|उच्च\s*न्यायालय)/gu, " Madras High Court ");
  result = result.replace(/(?:जेकेएसएसबी|जे\s*के\s*एस\s*एस\s*बी)\s*(?:एसआई|एस\s*आई|सब\s*इंस्पेक्टर)/gu, " JKSSB SI ");
  result = result.replace(/(?:सीआरपीएफ|सी\s*आर\s*पी\s*एफ)\s*(?:पैरा\s*मेडिकल|पैरामेडिकल)/gu, " CRPF Paramedical ");
  result = result.replace(/(?:ईस्टर्न\s*रेलवे|पूर्वी\s*रेलवे)\s*(?:अप्रेंटिस|अप्रेन्टिस|अपरेंटिस)/gu, " Eastern Railway Apprentice ");
  result = result.replace(/(?:टीजीपीएससी|तेलंगाना\s*पीएससी)\s*(?:टेक्निकल|तकनीकी)/gu, " TGPSC Technical ");
  result = result.replace(/(?:केईए|के\s*ई\s*ए)\s*(?:कृषि\s*अधिकारी|एग्रीकल्चर)/gu, " KEA Agriculture ");
  result = result.replace(/नाबार्ड(?:\s+ग्रेड\s*ए)?/gu, " NABARD Grade A ");
  result = result.replace(/नेशनल\s*सीड्स\s*कॉर्पोरेशन|राष्ट्रीय\s*बीज\s*निगम|एनएससीएल/gu, " National Seeds Corporation ");
  result = result.replace(/बैंक\s*ऑफ\s*महाराष्ट्र/gu, " Bank of Maharashtra ");
  result = result.replace(/आरसीएफ(?:एल)?|राष्ट्रीय\s*केमिकल्स\s*एंड\s*फर्टिलाइजर्स/gu, " RCF Recruitment ");
  result = result.replace(/आईपीपीबी|इंडिया\s*पोस्ट\s*पेमेंट्स\s*बैंक/gu, " IPPB Cyber Security Experts ");
  result = result.replace(/एनएचपीसी/gu, " NHPC ");
  result = result.replace(/(?:यूपी|उत्तर\s*प्रदेश)\s*पुलिस\s*(?:एसआई|SI|एएसआई|ASI)(?:\s*(?:गोपनीय|लिपिक|लेखा))?/gu, " UP Police SI Confidential ");
  result = result.replace(/(?:इंडियन\s*)?कोस्ट\s*गार्ड(?:\s*(?:असिस्टेंट\s*कमांडेंट|एसी))?|भारतीय\s*तटरक्षक(?:\s*सहायक\s*कमांडेंट)?/gu, " Indian Coast Guard Assistant Commandant ");
  result = result.replace(/लद्दाख(?:\s*एलएसएसएसएसबी)?|एलएसएसएसएसबी/gu, " Ladakh LSSSSB ");
  if (result === query && !/\b(?:NABARD|National Seeds Corporation|NSCL|Bank of Maharashtra|BOM|RCF(?:L)?|IPPB|India Post Payments Bank|NHPC|UP Police (?:SI|ASI)|UP (?:SI|ASI)|Indian Coast Guard|Coast Guard AC|ICG AC|ICG Assistant Commandant|CGCAT|Ladakh LSSSSB|LSSSSB|CRPF Paramedical|Eastern Railway Apprentice|TGPSC Technical|KEA Agriculture|UIIC Assistant|Madras High Court|JKSSB SI|JKSSB Constable|JKSSB Junior Assistant|NPCIL MAPS|DSSSB|OICL AO)\b/iu.test(result)) return result;
  return result
    .replace(/हस्ताक्षर|सिग्नेचर/gu, ' signature ')
    .replace(/फोटो|फ़ोटो|इमेज|चित्र/gu, ' photo ')
    .replace(/[०-९]/gu, (digit) => String('०१२३४५६७८९'.indexOf(digit)));
}

const norm = (s: string): string => normalizeNewRecruitmentQuery(normalizeCuetPgQuery(normalizeGroupDQuery(s))).toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
const compact = (s: string): string => norm(s).replace(/ /g, '');

type EntryKind = 'id' | 'alias' | 'name' | 'slug' | 'category';
interface IndexEntry {
  exam: ExamPreset;
  kind: EntryKind;
  key: string;
  compact: string;
}

const ENTRIES: IndexEntry[] = EXAMS.flatMap((exam): IndexEntry[] => [
  { exam, kind: 'id', key: norm(exam.id), compact: compact(exam.id) },
  { exam, kind: 'slug', key: norm(exam.slug), compact: compact(exam.slug) },
  { exam, kind: 'name', key: norm(exam.name), compact: compact(exam.name) },
  ...exam.aliases.map((a): IndexEntry => ({ exam, kind: 'alias', key: norm(a), compact: compact(a) })),
  { exam, kind: 'category', key: norm(exam.category), compact: compact(exam.category) },
]);

const BASE_SCORE: Record<EntryKind, number> = { alias: 100, slug: 97, id: 95, name: 70, category: 60 };

function levenshtein(a: string, b: string): number {
  if (a === b) return 0;
  let prev = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) {
    const cur = [i];
    for (let j = 1; j <= b.length; j++) {
      cur[j] = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
    }
    prev = cur;
  }
  return prev[b.length];
}

function scoreEntry(q: string, qc: string, e: IndexEntry): number {
  const base = BASE_SCORE[e.kind];
  if (e.key === q || e.compact === qc) return base;
  if (e.key.startsWith(q) || e.compact.startsWith(qc)) return base - 15;
  if (qc.length >= 3 && e.compact.includes(qc)) return base - 30;
  const tokens = q.split(' ');
  const entryTokens = e.key.split(' ');
  if (tokens.every((t) => entryTokens.some((x) => x.startsWith(t)))) return base - 35;
  if (qc.length >= 4 && levenshtein(qc, e.compact) <= 1) return base - 45;
  return 0;
}

export interface ExamSearchHit {
  exam: ExamPreset;
  score: number;
  matchedOn: string;
}

/** Fuzzy search across exam ids, names and aliases. Highest score first. */
export function searchExams(query: string, limit = 8): ExamSearchHit[] {
  const fullQuery = norm(query);
  if (!fullQuery) return [];
  // Preserve exam aliases, but ignore tool-intent words when a visitor types a full query.
  const cleaned = fullQuery.replace(/\b(photo|photograph|signature|sign|image|resizer|resize|compressor|compress|online|free|size|kb|tool)\b/g, ' ').replace(/\s+/g, ' ').trim();
  const q = (cleaned || fullQuery).replace(/^combined defence services(?: examination)?$/, 'cds');
  const qc = q.replace(/ /g, '');
  const best = new Map<string, ExamSearchHit>();
  for (const e of ENTRIES) {
    const score = scoreEntry(q, qc, e);
    if (score <= 0) continue;
    const cur = best.get(e.exam.id);
    if (!cur || score > cur.score) best.set(e.exam.id, { exam: e.exam, score, matchedOn: e.key });
  }
  return [...best.values()]
    .sort((a, b) => b.score - a.score || a.exam.name.localeCompare(b.exam.name))
    .slice(0, limit);
}

/** Exact alias resolver: "IAS" -> UPSC, "SSC CGL" -> SSC, etc. */
export function resolveAlias(query: string): ExamPreset | undefined {
  const qc = compact(query);
  if (!qc) return undefined;
  const hit = ENTRIES.find((e) => e.kind === 'alias' && e.compact === qc)
    ?? ENTRIES.find((e) => e.kind === 'name' && e.compact === qc);
  return hit?.exam;
}

export function getExamById(id: string): ExamPreset | undefined {
  return EXAMS.find((e) => e.id === id);
}

/** Route slug for an exam (kept for existing app/component imports). Prefer `exam.slug`. */
export function examSlug(exam: ExamPreset): string {
  return exam.slug;
}

/** Lookup by the SEO slug used for /exam/[slug] routes. */
export function getExamBySlug(slug: string): ExamPreset | undefined {
  const s = slug.trim().toLowerCase();
  return EXAMS.find((e) => e.slug === s);
}

/** All slugs, for generateStaticParams in /exam/[slug]. */
export function getAllExamSlugs(): string[] {
  return EXAMS.map((e) => e.slug);
}

/** Exams grouped by category, in dataset order. */
export function getExamsByCategory(): Record<string, ExamPreset[]> {
  const out: Record<string, ExamPreset[]> = {};
  for (const e of EXAMS) (out[e.category] ??= []).push(e);
  return out;
}

export function getDocumentSpec(examId: string, docKey: string): DocumentSpec | undefined {
  return getExamById(examId)?.documents[docKey];
}
