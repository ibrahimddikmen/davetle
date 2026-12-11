import type { CSSProperties } from "react";

export type ButterflyPaletteKey = "gold" | "pink" | "lavender" | "turquoise";

interface ButterflyPalette {
  glow: string;
  upperFill: string;
  lowerFill: string;
  accent: string;
  stroke: string;
}

const BUTTERFLY_PALETTES: Record<ButterflyPaletteKey, ButterflyPalette> = {
  gold: {
    glow: "#F5D782",
    upperFill: "#E8C670",
    lowerFill: "#C99F45",
    accent: "#FFF3CC",
    stroke: "#F6DF9A",
  },
  pink: {
    glow: "#F7C5D3",
    upperFill: "#F2B8C6",
    lowerFill: "#D88EA2",
    accent: "#FFE7EE",
    stroke: "#FAD5DF",
  },
  lavender: {
    glow: "#D9C4F7",
    upperFill: "#CBB2F0",
    lowerFill: "#9B7FD1",
    accent: "#F0E7FF",
    stroke: "#E2D2FA",
  },
  turquoise: {
    glow: "#9AE8E1",
    upperFill: "#7AD7CF",
    lowerFill: "#4BA9A2",
    accent: "#D9FAF6",
    stroke: "#B3EFEA",
  },
};

export function ButterflySvg({
  palette,
  flapDurationMs,
  flapDelayMs,
  paused,
  className = "h-10 w-10",
}: {
  palette: ButterflyPaletteKey;
  flapDurationMs: number;
  flapDelayMs: number;
  paused: boolean;
  className?: string;
}) {
  const colors = BUTTERFLY_PALETTES[palette];
  const wingStyle = {
    "--kb-flap-dur": `${flapDurationMs}ms`,
    "--kb-flap-delay": `${flapDelayMs}ms`,
    animationPlayState: paused ? "paused" : "running",
  } as CSSProperties;

  return (
    <svg
      viewBox="0 0 64 64"
      fill="none"
      aria-hidden="true"
      className={className}
    >
      {/* Hafif parlama katmanı (drop-shadow yerine yumuşak opacity katmanları) */}
      <ellipse cx="32" cy="32" rx="26" ry="20" fill={colors.glow} opacity="0.10" />
      <ellipse cx="32" cy="32" rx="18" ry="13" fill={colors.glow} opacity="0.14" />

      {/* Sol kanat */}
      <g className="kb-wing-left" style={wingStyle}>
        <path
          d="M31 30C24 16 11 10 8 20c-2 7 5 14 14 15-8 2-12 9-7 15 4 5 13 0 16-14V30z"
          fill={colors.upperFill}
          fillOpacity="0.72"
          stroke={colors.stroke}
          strokeWidth="1.1"
        />
        <path
          d="M31 35c-7 2-13 7-10 13 3 4 9 0 10-13z"
          fill={colors.lowerFill}
          fillOpacity="0.62"
        />
        <path
          d="M28 29C22 22 15 19 12 22"
          stroke={colors.accent}
          strokeWidth="0.9"
          strokeLinecap="round"
          opacity="0.75"
        />
        <circle cx="17" cy="23" r="1.7" fill={colors.accent} opacity="0.82" />
        <circle cx="21" cy="41" r="1.2" fill={colors.accent} opacity="0.7" />
      </g>

      {/* Sağ kanat */}
      <g className="kb-wing-right" style={wingStyle}>
        <path
          d="M33 30c7-14 20-20 23-10 2 7-5 14-14 15 8 2 12 9 7 15-4 5-13 0-16-14V30z"
          fill={colors.upperFill}
          fillOpacity="0.72"
          stroke={colors.stroke}
          strokeWidth="1.1"
        />
        <path
          d="M33 35c7 2 13 7 10 13-3 4-9 0-10-13z"
          fill={colors.lowerFill}
          fillOpacity="0.62"
        />
        <path
          d="M36 29c6-7 13-10 16-7"
          stroke={colors.accent}
          strokeWidth="0.9"
          strokeLinecap="round"
          opacity="0.75"
        />
        <circle cx="47" cy="23" r="1.7" fill={colors.accent} opacity="0.82" />
        <circle cx="43" cy="41" r="1.2" fill={colors.accent} opacity="0.7" />
      </g>

      {/* Gövde ve antenler */}
      <path
        d="M32 22v22"
        stroke={colors.accent}
        strokeWidth="1.8"
        strokeLinecap="round"
        opacity="0.92"
      />
      <path
        d="M31 23c-2-5-5-7-7-7M33 23c2-5 5-7 7-7"
        stroke={colors.stroke}
        strokeWidth="1"
        strokeLinecap="round"
        opacity="0.8"
      />
    </svg>
  );
}

export function PetalSvg({
  variant = 0,
  color = "#F2B8C6",
  className = "h-4 w-4",
}: {
  variant?: number;
  color?: string;
  className?: string;
}) {
  if (variant % 3 === 1) {
    return (
      <svg viewBox="0 0 24 24" fill="none" aria-hidden="true" className={className}>
        <path
          d="M12 2C7 7 5 13 8 19c2 3 6 3 8 0 3-6 1-12-4-17z"
          fill={color}
          fillOpacity="0.58"
        />
        <path
          d="M12 5c-1 4-1 8 0 13"
          stroke="#FFF5F7"
          strokeWidth="0.8"
          strokeLinecap="round"
          opacity="0.5"
        />
      </svg>
    );
  }
  if (variant % 3 === 2) {
    return (
      <svg viewBox="0 0 24 24" fill="none" aria-hidden="true" className={className}>
        <path
          d="M4 13C7 6 14 4 20 7c-2 7-7 13-14 12-2 0-3-3-2-6z"
          fill={color}
          fillOpacity="0.52"
        />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 24 24" fill="none" aria-hidden="true" className={className}>
      <path
        d="M12 3C8 6 6 12 9 18c1.5 2.5 4.5 2.5 6 0 3-6 1-12-3-15z"
        fill={color}
        fillOpacity="0.62"
      />
    </svg>
  );
}

export function CornerFloralFrame({
  position,
}: {
  position: "top-left" | "top-right" | "bottom-left" | "bottom-right";
}) {
  const transformClass =
    position === "top-right"
      ? "scale-x-[-1]"
      : position === "bottom-left"
        ? "scale-y-[-1]"
        : position === "bottom-right"
          ? "scale-[-1]"
          : "";

  return (
    <svg
      viewBox="0 0 88 88"
      fill="none"
      aria-hidden="true"
      className={`pointer-events-none h-16 w-16 text-[#E5C26F]/65 ${transformClass}`}
    >
      <path
        d="M6 82V18C6 11.4 11.4 6 18 6h64"
        stroke="currentColor"
        strokeWidth="1"
        opacity="0.6"
      />
      <path
        d="M12 58C13 36 22 20 44 13"
        stroke="currentColor"
        strokeWidth="1.15"
        strokeLinecap="round"
      />
      <path
        d="M23 30c-5-3-9-2-10 2 4 3 8 2 10-2zM32 21c-2-5 0-9 4-10 2 4 1 8-4 10zM17 44c-5-1-8 2-8 6 4 1 8-1 8-6z"
        fill="#E5C26F"
        fillOpacity="0.35"
        stroke="currentColor"
        strokeWidth="0.9"
      />
      <circle cx="46" cy="13" r="2.2" fill="#F2B8C6" opacity="0.85" />
      <circle cx="13" cy="60" r="1.8" fill="#F2B8C6" opacity="0.75" />
      <circle cx="25" cy="24" r="1.4" fill="#FFF3CC" opacity="0.8" />
    </svg>
  );
}

export function FloralDivider({ className = "mx-auto w-44" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 200 28"
      fill="none"
      aria-hidden="true"
      className={className}
    >
      <path
        d="M12 14h64M124 14h64"
        stroke="#E5C26F"
        strokeWidth="0.9"
        strokeLinecap="round"
        opacity="0.55"
      />
      <path
        d="M78 14c6-6 14-6 22 0-8 6-16 6-22 0zM122 14c-6-6-14-6-22 0 8 6 16 6 22 0z"
        fill="#E5C26F"
        fillOpacity="0.22"
        stroke="#E5C26F"
        strokeWidth="0.9"
      />
      <circle cx="100" cy="14" r="3.2" fill="#F2B8C6" opacity="0.9" />
      <circle cx="100" cy="14" r="6" fill="#F2B8C6" opacity="0.16" />
      <circle cx="64" cy="14" r="1.5" fill="#E5C26F" opacity="0.7" />
      <circle cx="136" cy="14" r="1.5" fill="#E5C26F" opacity="0.7" />
    </svg>
  );
}

export function WaxSealEmblem({ className = "h-20 w-20" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 96 96"
      fill="none"
      aria-hidden="true"
      className={className}
    >
      {/* Dış parıltı katmanı */}
      <circle cx="48" cy="48" r="46" fill="#E5C26F" opacity="0.12" />
      <circle cx="48" cy="48" r="39" fill="#0B222C" stroke="#E5C26F" strokeWidth="1.5" />
      <circle
        cx="48"
        cy="48"
        r="33"
        stroke="#E5C26F"
        strokeWidth="0.9"
        strokeDasharray="3 3"
        opacity="0.75"
      />
      <circle cx="48" cy="48" r="27" fill="#C99F45" fillOpacity="0.18" stroke="#F2B8C6" strokeWidth="0.8" opacity="0.8" />
      {/* Mühür içi kelebek silüeti */}
      <path
        d="M47 46C42 36 32 32 30 39c-1.5 5 3.5 10 10 10.5-5.5 1.5-8.5 6.5-5 10.5 3 3.5 9.5 0 12-9.5V46z"
        fill="#EED082"
        fillOpacity="0.9"
      />
      <path
        d="M49 46c5-10 15-14 17-7 1.5 5-3.5 10-10 10.5 5.5 1.5 8.5 6.5 5 10.5-3 3.5-9.5 0-12-9.5V46z"
        fill="#EED082"
        fillOpacity="0.9"
      />
      <path
        d="M48 39v19"
        stroke="#FFF6DC"
        strokeWidth="1.6"
        strokeLinecap="round"
      />
      <circle cx="48" cy="18" r="1.8" fill="#F2B8C6" />
      <circle cx="48" cy="78" r="1.8" fill="#F2B8C6" />
      <circle cx="18" cy="48" r="1.5" fill="#E5C26F" />
      <circle cx="78" cy="48" r="1.5" fill="#E5C26F" />
    </svg>
  );
}

export function ClosingGoldBranch({ className = "mx-auto w-56" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 240 64"
      fill="none"
      aria-hidden="true"
      className={className}
    >
      <path
        d="M22 44C62 24 106 18 120 32c14 14 58 8 98-12"
        stroke="#E5C26F"
        strokeWidth="1.4"
        strokeLinecap="round"
      />
      {/* Sol yapraklar */}
      <path
        d="M52 33c-3-8 1-14 8-15 1 7-2 13-8 15zM78 26c-5-7-2-14 4-17 3 7 1 13-4 17zM65 34c5 6 12 7 17 3-4-6-11-7-17-3z"
        fill="#E5C26F"
        fillOpacity="0.28"
        stroke="#E5C26F"
        strokeWidth="1"
      />
      {/* Sağ yapraklar */}
      <path
        d="M162 34c3 8-1 14-8 15-1-7 2-13 8-15zM188 27c5 7 2 14-4 17-3-7-1-13 4-17zM174 26c-5-6-12-7-17-3 4 6 11 7 17 3z"
        fill="#E5C26F"
        fillOpacity="0.28"
        stroke="#E5C26F"
        strokeWidth="1"
      />
      {/* Pudra pembesi tomurcuklar */}
      <circle cx="120" cy="32" r="4" fill="#F2B8C6" opacity="0.9" />
      <circle cx="120" cy="32" r="8" fill="#F2B8C6" opacity="0.18" />
      <circle cx="96" cy="24" r="2.2" fill="#F2B8C6" opacity="0.78" />
      <circle cx="144" cy="38" r="2.2" fill="#F2B8C6" opacity="0.78" />
      <circle cx="38" cy="38" r="1.8" fill="#FFF3CC" opacity="0.8" />
      <circle cx="204" cy="22" r="1.8" fill="#FFF3CC" opacity="0.8" />
    </svg>
  );
}
