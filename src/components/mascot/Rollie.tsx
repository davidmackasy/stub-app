type RollieProps = {
  /** Max 48px per design spec */
  size?: number;
  className?: string;
  /** Stamp animates down/up (parsing, milestones) */
  stamping?: boolean;
  ariaHidden?: boolean;
};

/**
 * Rollie — receipt-roll mascot. Flat SVG, paper/ink/receipt-red/sage palette only.
 */
export function Rollie({
  size = 40,
  className = "",
  stamping = false,
  ariaHidden = true,
}: RollieProps) {
  const px = Math.min(size, 48);

  return (
    <svg
      width={px}
      height={px}
      viewBox="0 0 48 48"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden={ariaHidden}
      role={ariaHidden ? undefined : "img"}
      aria-label={ariaHidden ? undefined : "Rollie, Stub mascot"}
    >
      {/* Shadow plate so Rollie reads on paper backgrounds */}
      <ellipse cx="24" cy="42" rx="14" ry="2.5" fill="#1A1A18" opacity="0.06" />
      {/* Receipt roll body — elevated white so she doesn't vanish on #FAF7F2 */}
      <rect
        x="7"
        y="15"
        width="30"
        height="28"
        rx="3"
        fill="#FFFDF9"
        stroke="#1A1A18"
        strokeWidth="0.75"
        strokeOpacity="0.12"
      />
      <rect x="7" y="15" width="30" height="28" rx="3" stroke="#E3DFD6" strokeWidth="1" fill="none" />
      {/* Terracotta curl edge */}
      <path d="M7 15 C5 19 5 25 7 30 L7 15 Z" fill="#C44536" opacity="0.45" />
      {/* Top sheet line */}
      <line x1="10" y1="19" x2="34" y2="19" stroke="#E3DFD6" strokeWidth="0.75" />
      {/* Face — ink dots + straight mouth */}
      <circle cx="18" cy="24" r="1.75" fill="#1A1A18" />
      <circle cx="26" cy="24" r="1.75" fill="#1A1A18" />
      <line
        x1="19"
        y1="29"
        x2="25"
        y2="29"
        stroke="#1A1A18"
        strokeWidth="1.25"
        strokeLinecap="round"
      />
      {/* Arm */}
      <path d="M31 32 L36 28" stroke="#1A1A18" strokeWidth="1.5" strokeLinecap="round" />
      {/* Rubber stamp */}
      <g className={stamping ? "animate-rollie-stamp" : ""} style={{ transformOrigin: "40px 26px" }}>
        <rect x="35" y="22" width="9" height="5" rx="1" fill="#C44536" />
        <rect x="36" y="19" width="7" height="3.5" rx="0.75" fill="#7A8B6F" />
      </g>
    </svg>
  );
}
