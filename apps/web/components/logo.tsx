export function Logo({ className = "h-8 w-8" }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 48 48" fill="none" aria-hidden="true">
      <path d="M24 4 42 16v16L24 44 6 32V16L24 4Z" stroke="currentColor" strokeWidth="1.6" />
      <path d="M24 4v40M6 16l18 10 18-10M6 32l18-10 18 10" stroke="currentColor" strokeWidth="1.2" opacity="0.7" />
      <path d="M24 14 33 20v8l-9 6-9-6v-8l9-6Z" fill="currentColor" opacity="0.18" />
      <circle cx="24" cy="24" r="2.2" fill="currentColor" />
    </svg>
  );
}

export function Wordmark() {
  return (
    <span className="inline-flex items-center gap-2 whitespace-nowrap font-medium tracking-tight">
      <Logo className="h-7 w-7 text-[var(--violet)]" />
      Reprism
    </span>
  );
}
