// Illustrations vectorielles. À remplacer par de vraies photos de la fondation
// dès qu'elles sont disponibles (voir public/images/LISEZMOI.md).

export function HeroLandscape({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 800 560" className={className} role="img" aria-label="Collines boisées de Lombok au bord de la mer">
      <defs>
        <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#f7e3bf" />
          <stop offset="1" stopColor="#f3eadb" />
        </linearGradient>
        <linearGradient id="sea" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#5fa7b3" />
          <stop offset="1" stopColor="#1d7489" />
        </linearGradient>
      </defs>
      <rect width="800" height="560" rx="28" fill="url(#sky)" />
      <circle cx="610" cy="140" r="62" fill="#f0b94a" opacity="0.85" />
      {/* volcan au loin */}
      <path d="M380 300 L520 150 L560 175 L700 300 Z" fill="#c9b79a" opacity="0.7" />
      <path d="M0 300 C120 250 220 270 320 290 C420 310 520 250 800 280 L800 340 L0 340 Z" fill="#a9bf88" />
      <rect y="330" width="800" height="70" fill="url(#sea)" />
      <path d="M0 360 h800" stroke="#fff" strokeOpacity="0.35" strokeWidth="2" strokeDasharray="18 22" />
      <path d="M0 395 C160 360 300 380 420 400 C560 422 680 380 800 390 L800 560 L0 560 Z" fill="#3f7d3a" />
      <path d="M0 450 C180 420 320 445 470 470 C600 490 700 455 800 460 L800 560 L0 560 Z" fill="#21492f" />
      {/* arbres */}
      {[
        [70, 430, 1.1], [140, 415, 0.8], [210, 432, 1.3], [300, 440, 0.9], [380, 452, 1.2],
        [470, 470, 0.85], [540, 455, 1.15], [620, 448, 0.95], [700, 440, 1.25], [760, 452, 0.8],
      ].map(([x, y, s], i) => (
        <g key={i} transform={`translate(${x} ${y}) scale(${s})`}>
          <g className="sway" style={{ animationDelay: `${i * 0.4}s` }}>
            <rect x="-3" y="-8" width="6" height="22" rx="2" fill="#6b4a2b" />
            <ellipse cx="0" cy="-30" rx="22" ry="28" fill={i % 3 === 0 ? "#8fb36a" : i % 3 === 1 ? "#5d9447" : "#3f7d3a"} />
            <ellipse cx="-7" cy="-38" rx="9" ry="11" fill="#fff" opacity="0.12" />
          </g>
        </g>
      ))}
      {/* école */}
      <g transform="translate(560 495)">
        <rect x="0" y="0" width="96" height="44" fill="#f3eadb" />
        <path d="M-10 2 L48 -30 L106 2 Z" fill="#b4632f" />
        <rect x="40" y="16" width="16" height="28" fill="#6b4a2b" />
        <rect x="12" y="12" width="16" height="12" fill="#1d7489" />
        <rect x="68" y="12" width="16" height="12" fill="#1d7489" />
      </g>
      {/* jeune plant */}
      <g transform="translate(180 520)">
        <path d="M0 0 v-26" stroke="#8fb36a" strokeWidth="4" strokeLinecap="round" />
        <path d="M0 -18 c-14 -4 -18 -14 -16 -20 c10 0 16 8 16 20Z M0 -22 c12 -6 18 -16 14 -22 c-10 2 -15 10 -14 22Z" fill="#8fb36a" />
      </g>
    </svg>
  );
}

export function TreeGlyph({
  className,
  hue = 0,
}: {
  className?: string;
  hue?: number;
}) {
  const greens = ["#3f7d3a", "#5d9447", "#8fb36a", "#2f6a3c", "#6f9f4c"];
  const fill = greens[Math.abs(hue) % greens.length];
  return (
    <svg viewBox="0 0 60 80" className={className} aria-hidden="true">
      <rect x="27" y="50" width="6" height="26" rx="2" fill="#6b4a2b" />
      <ellipse cx="30" cy="34" rx="24" ry="30" fill={fill} />
      <ellipse cx="22" cy="24" rx="8" ry="10" fill="#fff" opacity="0.14" />
    </svg>
  );
}

export function ProjectIcon({ slug, className }: { slug: string; className?: string }) {
  const common = { fill: "none", stroke: "currentColor", strokeWidth: 1.8, strokeLinecap: "round" as const, strokeLinejoin: "round" as const };
  switch (slug) {
    case "arbres":
      return (
        <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
          <path {...common} d="M12 22v-7M12 15c-4 0-7-2.5-7-6.5S8 2 12 2s7 2.5 7 6.5S16 15 12 15ZM12 11l-3-2M12 13l3-2.5" />
        </svg>
      );
    case "enseignants":
      return (
        <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
          <path {...common} d="M2 9l10-5 10 5-10 5L2 9ZM6 11v5c3 2.5 9 2.5 12 0v-5M22 9v6" />
        </svg>
      );
    case "ecole":
      return (
        <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
          <path {...common} d="M4 5.5C4 4.7 4.7 4 5.5 4H11v15H5.5c-.8 0-1.5.6-1.5 1.4V5.5ZM20 5.5c0-.8-.7-1.5-1.5-1.5H13v15h5.5c.8 0 1.5.6 1.5 1.4V5.5ZM11 19c0 .6.4 1 1 1s1-.4 1-1" />
        </svg>
      );
    case "filles":
      return (
        <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
          <path {...common} d="M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8ZM5 21c.8-3.8 3.6-6 7-6s6.2 2.2 7 6M4 4l3 2M20 4l-3 2" />
        </svg>
      );
    case "aquaponie":
      return (
        <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
          <path {...common} d="M3 17c3-3 6-3 9 0s6 3 9 0M7 13c2-2 5-2 7 0-2 2-5 2-7 0ZM14 13l2-1.5v3L14 13ZM12 9V3M12 6c-2-1-3-2.5-3-4 2 0 3 1.5 3 4ZM12 6c2-1 3-2.5 3-4-2 0-3 1.5-3 4Z" />
        </svg>
      );
    default:
      return (
        <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
          <path {...common} d="M12 21s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 11c0 5.6-7 10-7 10Z" />
        </svg>
      );
  }
}
