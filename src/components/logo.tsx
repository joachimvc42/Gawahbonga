export function Logo({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 40 40" className={className} aria-hidden="true">
      <circle cx="20" cy="20" r="20" fill="var(--color-forest)" />
      <path d="M20 8c-6 4-9 9-9 14 0 4.5 4 8 9 8s9-3.5 9-8c0-5-3-10-9-14Z" fill="var(--color-moss)" />
      <path d="M20 13v19M20 20l-4-3M20 24l4.5-3.5" stroke="var(--color-forest)" strokeWidth="1.8" strokeLinecap="round" fill="none" />
      <path d="M8 31c4-2 8-2 12 0s8 2 12 0" stroke="var(--color-sand)" strokeWidth="1.6" fill="none" strokeLinecap="round" />
    </svg>
  );
}
