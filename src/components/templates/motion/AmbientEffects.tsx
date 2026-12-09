"use client";

import { useState, type CSSProperties, type ReactNode } from "react";

export type AmbientEffectType = "butterflies" | "shimmer" | "stars" | "petals";

interface ParticleConfig {
  id: number;
  top: string;
  left: string;
  size: number;
  delay: string;
  driftX: number;
  driftY: number;
  rotate: number;
}

const BUTTERFLY_PARTICLES: ParticleConfig[] = [
  { id: 1, top: "8%", left: "8%", size: 28, delay: "0s", driftX: 28, driftY: 95, rotate: 14 },
  { id: 2, top: "20%", left: "82%", size: 22, delay: "0.9s", driftX: -24, driftY: 120, rotate: -18 },
  { id: 3, top: "48%", left: "6%", size: 20, delay: "1.6s", driftX: 20, driftY: 105, rotate: 12 },
  { id: 4, top: "68%", left: "84%", size: 26, delay: "0.4s", driftX: -28, driftY: 85, rotate: -15 },
];

const SHIMMER_PARTICLES: ParticleConfig[] = [
  { id: 1, top: "10%", left: "14%", size: 14, delay: "0s", driftX: 12, driftY: 60, rotate: 45 },
  { id: 2, top: "16%", left: "82%", size: 10, delay: "0.7s", driftX: -14, driftY: 80, rotate: 30 },
  { id: 3, top: "30%", left: "24%", size: 8, delay: "1.4s", driftX: 10, driftY: 70, rotate: 20 },
  { id: 4, top: "38%", left: "88%", size: 15, delay: "0.3s", driftX: -12, driftY: 90, rotate: 60 },
  { id: 5, top: "55%", left: "10%", size: 11, delay: "1.1s", driftX: 16, driftY: 75, rotate: 25 },
  { id: 6, top: "65%", left: "78%", size: 13, delay: "1.9s", driftX: -10, driftY: 85, rotate: 40 },
  { id: 7, top: "80%", left: "18%", size: 9, delay: "0.5s", driftX: 14, driftY: 65, rotate: 15 },
  { id: 8, top: "86%", left: "86%", size: 14, delay: "1.5s", driftX: -12, driftY: 50, rotate: 35 },
];

const STAR_PARTICLES: ParticleConfig[] = [
  { id: 1, top: "7%", left: "12%", size: 16, delay: "0s", driftX: 8, driftY: 45, rotate: 25 },
  { id: 2, top: "12%", left: "76%", size: 12, delay: "0.8s", driftX: -10, driftY: 60, rotate: -20 },
  { id: 3, top: "22%", left: "44%", size: 8, delay: "1.5s", driftX: 6, driftY: 55, rotate: 15 },
  { id: 4, top: "33%", left: "88%", size: 18, delay: "0.4s", driftX: -12, driftY: 70, rotate: 35 },
  { id: 5, top: "45%", left: "9%", size: 11, delay: "1.2s", driftX: 10, driftY: 65, rotate: -15 },
  { id: 6, top: "58%", left: "82%", size: 14, delay: "2.1s", driftX: -8, driftY: 55, rotate: 20 },
  { id: 7, top: "72%", left: "16%", size: 16, delay: "0.6s", driftX: 12, driftY: 50, rotate: 40 },
  { id: 8, top: "84%", left: "74%", size: 10, delay: "1.7s", driftX: -10, driftY: 45, rotate: -25 },
];

const PETAL_PARTICLES: ParticleConfig[] = [
  { id: 1, top: "9%", left: "10%", size: 20, delay: "0.2s", driftX: 20, driftY: 90, rotate: 28 },
  { id: 2, top: "24%", left: "84%", size: 18, delay: "1.1s", driftX: -22, driftY: 110, rotate: -24 },
  { id: 3, top: "56%", left: "8%", size: 16, delay: "0.7s", driftX: 18, driftY: 85, rotate: 32 },
  { id: 4, top: "76%", left: "86%", size: 22, delay: "1.6s", driftX: -18, driftY: 75, rotate: -20 },
];

function ButterflySvg({ color, size }: { color: string; size: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 32 32"
      fill="none"
      className="animate-butterfly-wing drop-shadow-sm"
    >
      <path
        d="M16 15C13 9 5 5 4 11c-1 5 6 7 12 4z"
        fill={color}
        fillOpacity="0.32"
        stroke={color}
        strokeWidth="1.2"
      />
      <path
        d="M16 15c3-6 11-10 12-4 1 5-6 7-12 4z"
        fill={color}
        fillOpacity="0.32"
        stroke={color}
        strokeWidth="1.2"
      />
      <path
        d="M16 16c-3 2-9 5-7 10 2 3 6-1 7-10z"
        fill={color}
        fillOpacity="0.22"
        stroke={color}
        strokeWidth="1.1"
      />
      <path
        d="M16 16c3 2 9 5 7 10-2 3-6-1-7-10z"
        fill={color}
        fillOpacity="0.22"
        stroke={color}
        strokeWidth="1.1"
      />
      <line
        x1="16"
        y1="10"
        x2="16"
        y2="23"
        stroke={color}
        strokeWidth="1.3"
        strokeLinecap="round"
      />
    </svg>
  );
}

function SparkleSvg({
  color,
  size,
  delay,
}: {
  color: string;
  size: number;
  delay: string;
}) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill={color}
      style={{ animationDelay: delay }}
      className="animate-twinkle"
    >
      <path d="M12 2l2.1 7.9L22 12l-7.9 2.1L12 22l-2.1-7.9L2 12l7.9-2.1L12 2z" />
    </svg>
  );
}

function PetalSvg({ color, size }: { color: string; size: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <path
        d="M12 3c5 3 8 8 6 14-5 2-10-1-12-6 1-4 3-6 6-8z"
        fill={color}
        fillOpacity="0.25"
        stroke={color}
        strokeWidth="1.2"
      />
    </svg>
  );
}

export default function AmbientEffects({
  type,
  color,
}: {
  type: AmbientEffectType;
  color: string;
}) {
  const list =
    type === "butterflies"
      ? BUTTERFLY_PARTICLES
      : type === "stars"
        ? STAR_PARTICLES
        : type === "petals"
          ? PETAL_PARTICLES
          : SHIMMER_PARTICLES;

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-10 mx-auto max-w-md overflow-hidden"
    >
      {list.map((item) => {
        const scrollStyle: CSSProperties = {
          top: item.top,
          left: item.left,
          transform: `translate3d(calc(var(--scroll-p, 0) * ${item.driftX}px), calc(var(--scroll-p, 0) * ${item.driftY}px), 0) rotate(calc(var(--scroll-p, 0) * ${item.rotate}deg))`,
        };

        return (
          <div
            key={item.id}
            style={scrollStyle}
            className="absolute transition-transform duration-100 ease-out"
          >
            <div
              style={{ animationDelay: item.delay }}
              className="animate-float-gentle"
            >
              {type === "butterflies" && (
                <ButterflySvg color={color} size={item.size} />
              )}
              {(type === "shimmer" || type === "stars") && (
                <SparkleSvg
                  color={color}
                  size={item.size}
                  delay={item.delay}
                />
              )}
              {type === "petals" && (
                <PetalSvg color={color} size={item.size} />
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
}

interface InteractiveEmblemProps {
  children: ReactNode;
  sparkleColor: string;
  hintText?: string;
}

/**
 * Telefonda dokunulduğunda zarif bir ışıltı patlaması veren etkileşimli rozet/süsleme.
 */
export function InteractiveEmblem({
  children,
  sparkleColor,
  hintText,
}: InteractiveEmblemProps) {
  const [burstKey, setBurstKey] = useState(0);

  const offsets = [
    { tx: "-36px", ty: "-34px" },
    { tx: "36px", ty: "-30px" },
    { tx: "-44px", ty: "14px" },
    { tx: "42px", ty: "16px" },
    { tx: "0px", ty: "-48px" },
  ];

  return (
    <div className="flex flex-col items-center">
      <button
        type="button"
        onClick={() => setBurstKey((prev) => prev + 1)}
        className="relative inline-flex cursor-pointer items-center justify-center rounded-full p-2 transition active:scale-95"
        aria-label="Süslemeye dokunarak ışıltı efektini oynat"
      >
        {children}

        {burstKey > 0 && (
          <span
            key={burstKey}
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 flex items-center justify-center"
          >
            {offsets.map((offset, index) => (
              <svg
                key={index}
                width="12"
                height="12"
                viewBox="0 0 24 24"
                fill={sparkleColor}
                style={
                  {
                    "--tx": offset.tx,
                    "--ty": offset.ty,
                  } as CSSProperties
                }
                className="animate-sparkle-burst absolute"
              >
                <path d="M12 2l2.1 7.9L22 12l-7.9 2.1L12 22l-2.1-7.9L2 12l7.9-2.1L12 2z" />
              </svg>
            ))}
          </span>
        )}
      </button>
      {hintText && (
        <span className="mt-1 text-[10px] tracking-wide opacity-60">
          {hintText}
        </span>
      )}
    </div>
  );
}
