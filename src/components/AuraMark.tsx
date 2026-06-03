export function AuraMark({ className = "text-slate-600" }: { className?: string }) {
  return (
    <span className={`font-display italic text-[1.6em] leading-none ${className}`}>
      au<span className="not-italic font-display">r</span>a
    </span>
  );
}

export function KeyIcon({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 48" fill="none" className={className} aria-hidden>
      <circle cx="12" cy="8" r="6" stroke="currentColor" strokeWidth="1" />
      <circle cx="12" cy="8" r="2" stroke="currentColor" strokeWidth="1" />
      <path d="M12 14V44" stroke="currentColor" strokeWidth="1" />
      <path d="M12 34H18" stroke="currentColor" strokeWidth="1" />
      <path d="M12 38H16" stroke="currentColor" strokeWidth="1" />
    </svg>
  );
}
