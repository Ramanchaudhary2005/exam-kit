'use client';

import { useState } from 'react';
import type { ExamPreset } from '@/types/contract';
import { ExamWorkspace } from './ExamWorkspace';

interface DualExamWorkspaceProps {
  exams: ExamPreset[];
  focusDocumentKey?: string;
}

export function DualExamWorkspace({
  exams,
  focusDocumentKey = 'photo',
}: DualExamWorkspaceProps) {
  const [activeId, setActiveId] = useState(exams[0]?.id ?? '');
  const activeExam = exams.find((e) => e.id === activeId) ?? exams[0];

  if (!activeExam) return null;

  return (
    <div className="w-full">
      <div className="max-w-3xl mx-auto px-4 sm:px-6 pt-3 flex items-center justify-center">
        <div className="inline-flex rounded-full border border-[#E5E7EB] bg-[#F8FAFC] p-1">
          {exams.map((ex) => {
            const active = ex.id === activeExam.id;
            return (
              <button
                key={ex.id}
                type="button"
                onClick={() => setActiveId(ex.id)}
                className={`px-4 py-1.5 rounded-full text-xs sm:text-sm font-medium transition-colors ${
                  active
                    ? 'bg-[#1A73E8] text-white shadow-2xs'
                    : 'text-[#4B5563] hover:text-[#1F2937]'
                }`}
              >
                {ex.name}
              </button>
            );
          })}
        </div>
      </div>

      <ExamWorkspace
        key={activeExam.id}
        exam={activeExam}
        focusDocumentKey={focusDocumentKey}
        hideTopBanner
      />
    </div>
  );
}
