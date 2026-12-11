"use client";

import { useId } from "react";

/**
 * Çift isimlerinden zarif baş harfler çıkarır (ör. "Defne & Mert" -> "D & M").
 */
export function extractCoupleInitials(names: string): string {
  const cleaned = names.trim();
  if (!cleaned) return "S & Ç";

  const parts = cleaned
    .split(/\s*(?:&|ve|,|\+|\/)\s*/i)
    .map((p) => p.trim())
    .filter(Boolean);

  if (parts.length >= 2) {
    const first = Array.from(parts[0])[0]?.toUpperCase() ?? "";
    const second = Array.from(parts[1])[0]?.toUpperCase() ?? "";
    if (first && second) return `${first} & ${second}`;
  }

  const words = cleaned.split(/\s+/).filter(Boolean);
  if (words.length >= 2) {
    const first = Array.from(words[0])[0]?.toUpperCase() ?? "";
    const second = Array.from(words[words.length - 1])[0]?.toUpperCase() ?? "";
    if (first && second) return `${first} & ${second}`;
  }

  return Array.from(cleaned)[0]?.toUpperCase() ?? "S";
}

/**
 * Mat şampanya altını dokulu balmumu mühür (üzerinde çiftin baş harfleri).
 */
export function WaxSealEmblem({
  initials,
  className = "",
}: {
  initials: string;
  className?: string;
}) {
  const uid = useId().replace(/:/g, "");

  return (
    <svg
      viewBox="0 0 120 120"
      fill="none"
      aria-hidden="true"
      className={className}
    >
      <defs>
        <radialGradient id={`sc-wax-outer-${uid}`} cx="38%" cy="32%" r="72%">
          <stop offset="0%" stopColor="#E6D2B0" />
          <stop offset="45%" stopColor="#C5A880" />
          <stop offset="82%" stopColor="#AC8E64" />
          <stop offset="100%" stopColor="#8F734B" />
        </radialGradient>
        <radialGradient id={`sc-wax-inner-${uid}`} cx="62%" cy="68%" r="70%">
          <stop offset="0%" stopColor="#DEC8A4" />
          <stop offset="55%" stopColor="#C1A37B" />
          <stop offset="100%" stopColor="#9A7E56" />
        </radialGradient>
        <linearGradient id={`sc-wax-rim-${uid}`} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#F5EAD6" stopOpacity="0.85" />
          <stop offset="50%" stopColor="#C5A880" stopOpacity="0.3" />
          <stop offset="100%" stopColor="#7C623D" stopOpacity="0.5" />
        </linearGradient>
      </defs>

      {/* Organik balmumu dış kenarı */}
      <path
        d="M60 7C71 6 80 12 89 15C98 18 107 25 110 35C113 44 114 53 113 62C112 72 110 83 103 91C96 99 88 106 78 109C68 112 58 114 48 111C38 108 27 104 20 96C13 88 8 78 7 67C6 56 8 44 12 34C16 24 25 16 35 12C44 8 51 8 60 7Z"
        fill={`url(#sc-wax-outer-${uid})`}
        stroke={`url(#sc-wax-rim-${uid})`}
        strokeWidth="1.2"
      />

      {/* Hafif kabartma iç halka */}
      <circle
        cx="60"
        cy="60"
        r="41"
        fill={`url(#sc-wax-inner-${uid})`}
        stroke="#EFE2CA"
        strokeOpacity="0.55"
        strokeWidth="1"
      />
      <circle
        cx="60"
        cy="60"
        r="36"
        stroke="#7F6540"
        strokeOpacity="0.32"
        strokeWidth="0.9"
        strokeDasharray="2 3"
      />

      {/* İnce zeytin yaprağı vurgusu (üst ve alt) */}
      <path
        d="M52 29C55 26 58 26 60 28C62 26 65 26 68 29"
        stroke="#F6EFE2"
        strokeOpacity="0.65"
        strokeWidth="1"
        strokeLinecap="round"
      />
      <path
        d="M52 91C55 94 58 94 60 92C62 94 65 94 68 91"
        stroke="#F6EFE2"
        strokeOpacity="0.65"
        strokeWidth="1"
        strokeLinecap="round"
      />

      {/* Çiftin baş harfleri */}
      <text
        x="60"
        y="65"
        textAnchor="middle"
        fill="#FAF6EE"
        fontSize="19"
        fontStyle="italic"
        fontWeight="500"
        letterSpacing="1.5"
        style={{ fontFamily: "var(--font-sc-display), Georgia, serif" }}
      >
        {initials}
      </text>
    </svg>
  );
}

/**
 * İsimlerin altında çizilme animasyonuyla açılan ince zeytin dalı / altın çizgi.
 */
export function OliveBranchAnimatedDivider({
  active,
  reducedMotion,
  className = "",
}: {
  active: boolean;
  reducedMotion: boolean;
  className?: string;
}) {
  const show = reducedMotion || active;

  return (
    <svg
      viewBox="0 0 260 36"
      fill="none"
      aria-hidden="true"
      className={className}
    >
      {/* Sol ve sağ ince altın çizgiler */}
      <path
        d="M12 18H96"
        stroke="#C5A880"
        strokeWidth="1"
        strokeLinecap="round"
        style={{
          strokeDasharray: 86,
          strokeDashoffset: show ? 0 : 86,
          transition: reducedMotion
            ? "none"
            : "stroke-dashoffset 950ms cubic-bezier(0.22, 1, 0.36, 1) 180ms",
        }}
      />
      <path
        d="M248 18H164"
        stroke="#C5A880"
        strokeWidth="1"
        strokeLinecap="round"
        style={{
          strokeDasharray: 86,
          strokeDashoffset: show ? 0 : 86,
          transition: reducedMotion
            ? "none"
            : "stroke-dashoffset 950ms cubic-bezier(0.22, 1, 0.36, 1) 180ms",
        }}
      />

      {/* Merkezdeki ince zeytin dalı */}
      <path
        d="M104 20C118 16 142 16 156 20"
        stroke="#7A8B76"
        strokeWidth="1.2"
        strokeLinecap="round"
        style={{
          strokeDasharray: 60,
          strokeDashoffset: show ? 0 : 60,
          transition: reducedMotion
            ? "none"
            : "stroke-dashoffset 850ms cubic-bezier(0.22, 1, 0.36, 1) 360ms",
        }}
      />

      {/* Yapraklar */}
      <g
        style={{
          opacity: show ? 1 : 0,
          transform: show ? "scale(1)" : "scale(0.88)",
          transformOrigin: "130px 18px",
          transition: reducedMotion
            ? "none"
            : "opacity 650ms ease 600ms, transform 650ms ease 600ms",
        }}
      >
        <path
          d="M116 17C113 11 117 7 123 11C121 15 119 16 116 17Z"
          fill="#7A8B76"
          fillOpacity="0.28"
          stroke="#7A8B76"
          strokeWidth="0.9"
        />
        <path
          d="M126 16C125 10 131 7 134 12C132 15 129 16 126 16Z"
          fill="#7A8B76"
          fillOpacity="0.35"
          stroke="#7A8B76"
          strokeWidth="0.9"
        />
        <path
          d="M144 17C147 11 143 7 137 11C139 15 141 16 144 17Z"
          fill="#7A8B76"
          fillOpacity="0.28"
          stroke="#7A8B76"
          strokeWidth="0.9"
        />
        <path
          d="M121 19C119 25 124 28 128 24C126 21 124 20 121 19Z"
          fill="#C5A880"
          fillOpacity="0.25"
          stroke="#C5A880"
          strokeWidth="0.9"
        />
        <path
          d="M139 19C141 25 136 28 132 24C134 21 136 20 139 19Z"
          fill="#C5A880"
          fillOpacity="0.25"
          stroke="#C5A880"
          strokeWidth="0.9"
        />
        <circle cx="130" cy="18" r="2" fill="#C5A880" />
      </g>
    </svg>
  );
}

/**
 * Minimalist ince geometrik köşe süslemesi.
 */
export function GeometricCornerOrnament({
  className = "",
}: {
  className?: string;
}) {
  return (
    <svg
      viewBox="0 0 48 48"
      fill="none"
      aria-hidden="true"
      className={className}
    >
      <path
        d="M4 34V10C4 6.68629 6.68629 4 10 4H34"
        stroke="#C5A880"
        strokeOpacity="0.65"
        strokeWidth="1"
      />
      <path
        d="M9 26V12C9 10.3431 10.3431 9 12 9H26"
        stroke="#7A8B76"
        strokeOpacity="0.45"
        strokeWidth="0.8"
      />
      <circle cx="9" cy="9" r="1.5" fill="#C5A880" fillOpacity="0.7" />
    </svg>
  );
}

/**
 * Süzülen beyaz çiçek yaprağı SVG.
 */
export function WhitePetalSvg({
  variant = 0,
  className = "",
}: {
  variant?: 0 | 1;
  className?: string;
}) {
  if (variant === 1) {
    return (
      <svg
        viewBox="0 0 28 28"
        fill="none"
        aria-hidden="true"
        className={className}
      >
        <path
          d="M14 3C19 5 23 11 21 18C19 23 14 26 11 24C7 22 6 15 8 10C10 6 12 4 14 3Z"
          fill="#FFFFFF"
          fillOpacity="0.9"
          stroke="#E5DDD0"
          strokeWidth="0.7"
        />
        <path
          d="M14 7C13.5 12 13 17 12 21"
          stroke="#C5A880"
          strokeOpacity="0.35"
          strokeWidth="0.6"
          strokeLinecap="round"
        />
      </svg>
    );
  }

  return (
    <svg
      viewBox="0 0 28 28"
      fill="none"
      aria-hidden="true"
      className={className}
    >
      <path
        d="M14 2C20 6 24 13 19 21C16 25 11 25 9 21C6 15 8 7 14 2Z"
        fill="#FFFDF9"
        fillOpacity="0.92"
        stroke="#DFD5C5"
        strokeWidth="0.7"
      />
      <path
        d="M14 6C14 11 14 16 13 21"
        stroke="#C5A880"
        strokeOpacity="0.3"
        strokeWidth="0.6"
        strokeLinecap="round"
      />
    </svg>
  );
}

/**
 * Süzülen adaçayı / okaliptüs yaprağı SVG.
 */
export function SageLeafSvg({
  className = "",
}: {
  className?: string;
}) {
  return (
    <svg
      viewBox="0 0 30 30"
      fill="none"
      aria-hidden="true"
      className={className}
    >
      <path
        d="M15 3C21 7 23 15 19 22C17 25 14 27 13 27C11 25 8 19 9 12C10 7 12 5 15 3Z"
        fill="#7A8B76"
        fillOpacity="0.24"
        stroke="#7A8B76"
        strokeOpacity="0.65"
        strokeWidth="0.85"
      />
      <path
        d="M15 6C14.5 13 14 19 13 26"
        stroke="#7A8B76"
        strokeOpacity="0.55"
        strokeWidth="0.7"
        strokeLinecap="round"
      />
    </svg>
  );
}

/**
 * Kapanış bölümü için minimalist botanik SVG mühür / okaliptüs süslemesi.
 */
export function ClosingBotanicalSeal({
  className = "",
}: {
  className?: string;
}) {
  return (
    <svg
      viewBox="0 0 140 56"
      fill="none"
      aria-hidden="true"
      className={className}
    >
      {/* Sol ve sağ narin okaliptüs dalları */}
      <path
        d="M18 32C34 30 48 27 60 28"
        stroke="#7A8B76"
        strokeWidth="1"
        strokeLinecap="round"
      />
      <path
        d="M122 32C106 30 92 27 80 28"
        stroke="#7A8B76"
        strokeWidth="1"
        strokeLinecap="round"
      />
      {/* Sol yaprakçıklar */}
      <ellipse
        cx="30"
        cy="24"
        rx="5"
        ry="3"
        transform="rotate(-24 30 24)"
        fill="#7A8B76"
        fillOpacity="0.22"
        stroke="#7A8B76"
        strokeWidth="0.8"
      />
      <ellipse
        cx="44"
        cy="23"
        rx="4.5"
        ry="2.6"
        transform="rotate(-18 44 23)"
        fill="#7A8B76"
        fillOpacity="0.22"
        stroke="#7A8B76"
        strokeWidth="0.8"
      />
      <ellipse
        cx="38"
        cy="36"
        rx="4.5"
        ry="2.6"
        transform="rotate(20 38 36)"
        fill="#C5A880"
        fillOpacity="0.2"
        stroke="#C5A880"
        strokeWidth="0.8"
      />
      {/* Sağ yaprakçıklar */}
      <ellipse
        cx="110"
        cy="24"
        rx="5"
        ry="3"
        transform="rotate(24 110 24)"
        fill="#7A8B76"
        fillOpacity="0.22"
        stroke="#7A8B76"
        strokeWidth="0.8"
      />
      <ellipse
        cx="96"
        cy="23"
        rx="4.5"
        ry="2.6"
        transform="rotate(18 96 23)"
        fill="#7A8B76"
        fillOpacity="0.22"
        stroke="#7A8B76"
        strokeWidth="0.8"
      />
      <ellipse
        cx="102"
        cy="36"
        rx="4.5"
        ry="2.6"
        transform="rotate(-20 102 36)"
        fill="#C5A880"
        fillOpacity="0.2"
        stroke="#C5A880"
        strokeWidth="0.8"
      />

      {/* Merkez minimalist botanik mühür */}
      <circle
        cx="70"
        cy="28"
        r="11"
        fill="#FAF9F6"
        stroke="#C5A880"
        strokeWidth="1"
      />
      <circle
        cx="70"
        cy="28"
        r="7.5"
        stroke="#7A8B76"
        strokeOpacity="0.45"
        strokeWidth="0.7"
        strokeDasharray="1.8 2.2"
      />
      <path
        d="M70 22V34M66 26C68 27 72 27 74 26"
        stroke="#7A8B76"
        strokeWidth="0.9"
        strokeLinecap="round"
      />
    </svg>
  );
}
