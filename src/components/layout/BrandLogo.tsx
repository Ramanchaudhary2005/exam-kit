interface BrandLogoProps {
  size?: 'sm' | 'lg';
  showWordmark?: boolean;
}

export function BrandLogo({ size = 'sm', showWordmark = true }: BrandLogoProps) {
  const iconSize = size === 'lg' ? 'w-10 h-10' : 'w-8 h-8';
  const textClass =
    size === 'lg'
      ? 'font-display text-3xl sm:text-4xl font-semibold tracking-tight text-[#1F2937]'
      : 'font-display font-semibold text-base tracking-tight text-[#1F2937]';

  return (
    <span className="inline-flex items-center gap-2.5">
      <svg
        xmlns="http://www.w3.org/2000/svg"
        viewBox="0 0 32 32"
        fill="none"
        aria-hidden="true"
        className={`${iconSize} shrink-0`}
      >
        <circle cx="16" cy="16" r="16" fill="#1A73E8" />
        <path
          d="M11 8.5H9.5C8.94772 8.5 8.5 8.94772 8.5 9.5V11M21 8.5H22.5C23.0523 8.5 23.5 8.94772 23.5 9.5V11M11 23.5H9.5C8.94772 23.5 8.5 23.0523 8.5 22.5V21M21 23.5H22.5C23.0523 23.5 23.5 23.0523 23.5 22.5V21"
          stroke="#FFFFFF"
          strokeWidth="2.2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <rect x="12" y="12" width="8" height="8" rx="1.5" stroke="#FFFFFF" strokeWidth="1.8" />
      </svg>
      {showWordmark && <span className={textClass}>ExamResizer</span>}
    </span>
  );
}
