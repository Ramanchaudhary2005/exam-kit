import { getDocumentAnchor, getExamIntentSlots, getExamSearchName } from '@/config/examSearchIntent';
import type { ExamPreset } from '@/types/contract';

/** Crawlable, keyboard-accessible shortcuts to real tool slots, not new doorway URLs. */
export function ExamIntentLinks({ exam, name }: { exam: ExamPreset; name?: string }) {
  const slots = getExamIntentSlots(exam, name ?? getExamSearchName(exam));
  if (!slots.length) return null;

  return (
    <nav aria-label="Choose your exam photo or signature tool" className="max-w-3xl w-full mx-auto px-4 sm:px-6 pt-3">
      <div className="flex flex-wrap justify-center gap-2">
        {slots.map((slot) => (
          <a
            key={slot.key}
            href={`#${getDocumentAnchor(slot.key)}`}
            className="inline-flex flex-col justify-center min-h-11 max-w-full px-3 py-2 rounded-xl bg-white border border-[#E5E7EB] hover:border-[#1A73E8] focus-visible:outline-2 focus-visible:outline-[#1A73E8] text-left"
          >
            <span className="text-xs font-semibold text-[#1A73E8]">{slot.label}</span>
            <span className="text-[11px] text-[#4B5563]">{slot.details}</span>
          </a>
        ))}
      </div>
    </nav>
  );
}
