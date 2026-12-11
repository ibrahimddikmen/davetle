"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";
import {
  ButterflySvg,
  PetalSvg,
  type ButterflyPaletteKey,
} from "./Ornaments";

interface Point {
  x: number; // 0..1 viewport width ratio
  y: number; // 0..1 viewport height ratio
}

interface ButterflyConfig {
  id: number;
  palette: ButterflyPaletteKey;
  size: number;
  durationSec: number; // 15..30s loop
  phaseOffset: number; // 0..1
  flapDurationMs: number;
  flapDelayMs: number;
  waypoints: Point[]; // closed smooth spline control points
  staticPos: Point; // used when prefers-reduced-motion is active
  staticRotate: number;
}

const BUTTERFLIES: ButterflyConfig[] = [
  {
    id: 1,
    palette: "gold",
    size: 46,
    durationSec: 22,
    phaseOffset: 0.05,
    flapDurationMs: 480,
    flapDelayMs: 0,
    waypoints: [
      { x: 0.08, y: 0.18 },
      { x: 0.32, y: 0.09 },
      { x: 0.78, y: 0.24 },
      { x: 0.88, y: 0.56 },
      { x: 0.52, y: 0.44 },
      { x: 0.14, y: 0.62 },
    ],
    staticPos: { x: 0.09, y: 0.16 },
    staticRotate: 18,
  },
  {
    id: 2,
    palette: "pink",
    size: 40,
    durationSec: 19,
    phaseOffset: 0.28,
    flapDurationMs: 430,
    flapDelayMs: 140,
    waypoints: [
      { x: 0.9, y: 0.2 },
      { x: 0.65, y: 0.36 },
      { x: 0.22, y: 0.26 },
      { x: 0.1, y: 0.52 },
      { x: 0.45, y: 0.78 },
      { x: 0.86, y: 0.7 },
    ],
    staticPos: { x: 0.88, y: 0.22 },
    staticRotate: -22,
  },
  {
    id: 3,
    palette: "lavender",
    size: 36,
    durationSec: 26,
    phaseOffset: 0.51,
    flapDurationMs: 560,
    flapDelayMs: 260,
    waypoints: [
      { x: 0.15, y: 0.82 },
      { x: 0.4, y: 0.66 },
      { x: 0.82, y: 0.84 },
      { x: 0.91, y: 0.44 },
      { x: 0.58, y: 0.14 },
      { x: 0.18, y: 0.38 },
    ],
    staticPos: { x: 0.1, y: 0.76 },
    staticRotate: 25,
  },
  {
    id: 4,
    palette: "turquoise",
    size: 38,
    durationSec: 24,
    phaseOffset: 0.74,
    flapDurationMs: 510,
    flapDelayMs: 90,
    waypoints: [
      { x: 0.85, y: 0.82 },
      { x: 0.68, y: 0.52 },
      { x: 0.89, y: 0.14 },
      { x: 0.48, y: 0.08 },
      { x: 0.12, y: 0.32 },
      { x: 0.28, y: 0.88 },
    ],
    staticPos: { x: 0.89, y: 0.78 },
    staticRotate: -16,
  },
  {
    id: 5,
    palette: "gold",
    size: 32,
    durationSec: 17,
    phaseOffset: 0.42,
    flapDurationMs: 410,
    flapDelayMs: 310,
    waypoints: [
      { x: 0.06, y: 0.46 },
      { x: 0.26, y: 0.74 },
      { x: 0.64, y: 0.9 },
      { x: 0.92, y: 0.62 },
      { x: 0.72, y: 0.12 },
      { x: 0.36, y: 0.3 },
    ],
    staticPos: { x: 0.07, y: 0.48 },
    staticRotate: 12,
  },
  {
    id: 6,
    palette: "pink",
    size: 34,
    durationSec: 29,
    phaseOffset: 0.16,
    flapDurationMs: 600,
    flapDelayMs: 180,
    waypoints: [
      { x: 0.76, y: 0.12 },
      { x: 0.94, y: 0.38 },
      { x: 0.74, y: 0.74 },
      { x: 0.34, y: 0.86 },
      { x: 0.08, y: 0.64 },
      { x: 0.26, y: 0.16 },
    ],
    staticPos: { x: 0.91, y: 0.52 },
    staticRotate: -28,
  },
  {
    id: 7,
    palette: "turquoise",
    size: 30,
    durationSec: 21,
    phaseOffset: 0.87,
    flapDurationMs: 460,
    flapDelayMs: 220,
    waypoints: [
      { x: 0.22, y: 0.12 },
      { x: 0.6, y: 0.22 },
      { x: 0.84, y: 0.46 },
      { x: 0.56, y: 0.76 },
      { x: 0.14, y: 0.88 },
      { x: 0.09, y: 0.36 },
    ],
    staticPos: { x: 0.14, y: 0.32 },
    staticRotate: 14,
  },
];

interface PetalConfig {
  id: number;
  leftPercent: number;
  size: number;
  durationSec: number;
  delaySec: number;
  swayPx: number;
  color: string;
  variant: number;
}

const PETALS: PetalConfig[] = [
  { id: 1, leftPercent: 6, size: 15, durationSec: 18, delaySec: -2, swayPx: 26, color: "#F2B8C6", variant: 0 },
  { id: 2, leftPercent: 14, size: 12, durationSec: 22, delaySec: -9, swayPx: -22, color: "#E8C670", variant: 1 },
  { id: 3, leftPercent: 24, size: 14, durationSec: 20, delaySec: -14, swayPx: 20, color: "#F7D0DA", variant: 2 },
  { id: 4, leftPercent: 35, size: 11, durationSec: 25, delaySec: -5, swayPx: -18, color: "#D9C4F7", variant: 0 },
  { id: 5, leftPercent: 48, size: 13, durationSec: 21, delaySec: -17, swayPx: 24, color: "#F2B8C6", variant: 1 },
  { id: 6, leftPercent: 59, size: 12, durationSec: 24, delaySec: -8, swayPx: -24, color: "#E8C670", variant: 2 },
  { id: 7, leftPercent: 71, size: 15, durationSec: 19, delaySec: -12, swayPx: 22, color: "#F7D0DA", variant: 0 },
  { id: 8, leftPercent: 82, size: 12, durationSec: 23, delaySec: -4, swayPx: -20, color: "#F2B8C6", variant: 1 },
  { id: 9, leftPercent: 91, size: 14, durationSec: 20, delaySec: -15, swayPx: -26, color: "#D9C4F7", variant: 2 },
  { id: 10, leftPercent: 18, size: 11, durationSec: 26, delaySec: -19, swayPx: 18, color: "#E8C670", variant: 0 },
  { id: 11, leftPercent: 65, size: 13, durationSec: 22, delaySec: -1, swayPx: 20, color: "#F2B8C6", variant: 2 },
  { id: 12, leftPercent: 88, size: 11, durationSec: 27, delaySec: -11, swayPx: -16, color: "#F7D0DA", variant: 1 },
];

interface SparkleParticle {
  x: number;
  y: number;
  radius: number;
  speedY: number;
  driftX: number;
  phase: number;
  twinkleSpeed: number;
  color: string;
}

interface InteractiveParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  radius: number;
  age: number;
  maxAge: number;
  color: string;
}

interface ButterflyAttraction {
  active: boolean;
  targetX: number;
  targetY: number;
  startSec: number;
  durationSec: number;
  orbitRadius: number;
  orbitSpeed: number;
  orbitPhase: number;
}

interface ButterflyRuntime {
  x: number;
  y: number;
  angleDeg: number;
  initialized: boolean;
  attraction: ButterflyAttraction;
}

const MAX_BURST_PARTICLES = 64;
const MAX_TRAIL_PARTICLES = 20;
const INTERACTIVE_GOLD_COLORS = ["#FFF6D6", "#F5D782", "#E8C670", "#F2B8C6"];

function smoothstep(edge0: number, edge1: number, x: number): number {
  const t = Math.max(0, Math.min(1, (x - edge0) / (edge1 - edge0)));
  return t * t * (3 - 2 * t);
}

function lerpAngleDeg(current: number, target: number, factor: number): number {
  const diff = ((((target - current) % 360) + 540) % 360) - 180;
  return current + diff * factor;
}

/**
 * Kapalı Catmull-Rom / kübik Bezier benzeri yumuşak eğri değerlendirmesi.
 */
function sampleClosedSpline(points: Point[], tNormalized: number): Point {
  const n = points.length;
  const scaled = (((tNormalized % 1) + 1) % 1) * n;
  const i1 = Math.floor(scaled) % n;
  const u = scaled - Math.floor(scaled);

  const p0 = points[(i1 - 1 + n) % n];
  const p1 = points[i1];
  const p2 = points[(i1 + 1) % n];
  const p3 = points[(i1 + 2) % n];

  const u2 = u * u;
  const u3 = u2 * u;

  const x =
    0.5 *
    (2 * p1.x +
      (-p0.x + p2.x) * u +
      (2 * p0.x - 5 * p1.x + 4 * p2.x - p3.x) * u2 +
      (-p0.x + 3 * p1.x - 3 * p2.x + p3.x) * u3);
  const y =
    0.5 *
    (2 * p1.y +
      (-p0.y + p2.y) * u +
      (2 * p0.y - 5 * p1.y + 4 * p2.y - p3.y) * u2 +
      (-p0.y + 3 * p1.y - 3 * p2.y + p3.y) * u3);

  return { x, y };
}

interface DeviceProfile {
  butterflyCount: number;
  sparkleCount: number;
  petalCount: number;
  reducedMotion: boolean;
}

export default function NightGardenBackground() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const parallaxLayerRef = useRef<HTMLDivElement | null>(null);
  const butterflyRefs = useRef<(HTMLDivElement | null)[]>([]);
  const [paused, setPaused] = useState(false);
  const [profile, setProfile] = useState<DeviceProfile>({
    butterflyCount: 5,
    sparkleCount: 30,
    petalCount: 8,
    reducedMotion: false,
  });

  useEffect(() => {
    const mediaQuery = window.matchMedia("(prefers-reduced-motion: reduce)");

    const updateProfile = () => {
      const width = window.innerWidth;
      const cores = navigator.hardwareConcurrency ?? 4;
      const isCompactOrLowPower = width < 640 || cores <= 4;

      setProfile({
        butterflyCount: isCompactOrLowPower ? 5 : 7,
        sparkleCount: isCompactOrLowPower ? 30 : 52,
        petalCount: isCompactOrLowPower ? 8 : 12,
        reducedMotion: mediaQuery.matches,
      });
    };

    updateProfile();
    window.addEventListener("resize", updateProfile, { passive: true });
    mediaQuery.addEventListener("change", updateProfile);

    return () => {
      window.removeEventListener("resize", updateProfile);
      mediaQuery.removeEventListener("change", updateProfile);
    };
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let width = window.innerWidth;
    let height = window.innerHeight;
    let dpr = Math.min(window.devicePixelRatio || 1, 2);

    const resizeCanvas = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resizeCanvas();

    const colors = ["#FFF7DF", "#F5D782", "#E8C670", "#FCE3EA"];
    const particles: SparkleParticle[] = Array.from(
      { length: profile.sparkleCount },
      (_, idx) => ({
        x: ((idx * 97.3) % 100) / 100 * width,
        y: ((idx * 53.7) % 100) / 100 * height,
        radius: 0.9 + (idx % 4) * 0.45,
        speedY: 6 + (idx % 5) * 3.2,
        driftX: ((idx % 7) - 3) * 2.2,
        phase: idx * 1.17,
        twinkleSpeed: 0.9 + (idx % 6) * 0.28,
        color: colors[idx % colors.length],
      })
    );

    const drawStaticSparkles = () => {
      ctx.clearRect(0, 0, width, height);
      for (const p of particles) {
        ctx.globalAlpha = 0.35;
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;
    };

    const placeStaticButterflies = () => {
      for (let i = 0; i < profile.butterflyCount; i++) {
        const el = butterflyRefs.current[i];
        const cfg = BUTTERFLIES[i];
        if (!el || !cfg) continue;
        const px = cfg.staticPos.x * width - cfg.size / 2;
        const py = cfg.staticPos.y * height - cfg.size / 2;
        el.style.transform = `translate3d(${px.toFixed(1)}px, ${py.toFixed(1)}px, 0) rotate(${cfg.staticRotate}deg)`;
        el.style.opacity = "0.72";
      }
    };

    if (profile.reducedMotion) {
      drawStaticSparkles();
      placeStaticButterflies();
      const onResizeStatic = () => {
        resizeCanvas();
        drawStaticSparkles();
        placeStaticButterflies();
      };
      window.addEventListener("resize", onResizeStatic, { passive: true });
      return () => {
        window.removeEventListener("resize", onResizeStatic);
      };
    }

    let rafId = 0;
    let lastTimestamp = performance.now();
    let elapsedSec = 0;
    let isHidden = document.hidden;

    const burstParticles: InteractiveParticle[] = [];
    const trailParticles: InteractiveParticle[] = [];
    const butterflyStates: ButterflyRuntime[] = Array.from(
      { length: profile.butterflyCount },
      () => ({
        x: 0,
        y: 0,
        angleDeg: 0,
        initialized: false,
        attraction: {
          active: false,
          targetX: 0,
          targetY: 0,
          startSec: 0,
          durationSec: 2.6,
          orbitRadius: 44,
          orbitSpeed: 2.2,
          orbitPhase: 0,
        },
      })
    );

    const isDesktopPointer = window.matchMedia(
      "(hover: hover) and (pointer: fine)"
    ).matches;
    let targetParallaxX = 0;
    let targetParallaxY = 0;
    let currentParallaxX = 0;
    let currentParallaxY = 0;
    let isPointerDown = false;
    let lastTrailTime = 0;

    const spawnBurst = (cx: number, cy: number) => {
      const count = 16; // 12-20 küçük altın parçacık
      for (let i = 0; i < count; i++) {
        if (burstParticles.length >= MAX_BURST_PARTICLES) {
          burstParticles.shift();
        }
        const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.35;
        const speed = 38 + Math.random() * 68;
        burstParticles.push({
          x: cx,
          y: cy,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed - 12,
          radius: 1.4 + Math.random() * 1.3,
          age: 0,
          maxAge: 0.8,
          color: INTERACTIVE_GOLD_COLORS[i % INTERACTIVE_GOLD_COLORS.length],
        });
      }
    };

    const spawnTrail = (cx: number, cy: number) => {
      if (trailParticles.length >= MAX_TRAIL_PARTICLES) {
        trailParticles.shift();
      }
      trailParticles.push({
        x: cx + (Math.random() - 0.5) * 6,
        y: cy + (Math.random() - 0.5) * 6,
        vx: (Math.random() - 0.5) * 14,
        vy: -10 - Math.random() * 14,
        radius: 1.2 + Math.random() * 1.1,
        age: 0,
        maxAge: 0.65,
        color:
          INTERACTIVE_GOLD_COLORS[
            Math.floor(Math.random() * INTERACTIVE_GOLD_COLORS.length)
          ],
      });
    };

    const attractNearestButterflies = (cx: number, cy: number) => {
      const attractCount = width < 640 ? 2 : 3;
      const ranked = butterflyStates
        .map((st, idx) => ({
          idx,
          distSq: (st.x - cx) ** 2 + (st.y - cy) ** 2,
        }))
        .sort((a, b) => a.distSq - b.distSq)
        .slice(0, attractCount);

      ranked.forEach((item, rankIdx) => {
        const st = butterflyStates[item.idx];
        if (!st) return;
        const dx = st.x - cx;
        const dy = st.y - cy;
        st.attraction = {
          active: true,
          targetX: cx,
          targetY: cy,
          startSec: elapsedSec,
          durationSec: 2.5 + rankIdx * 0.25,
          orbitRadius: 34 + rankIdx * 16,
          orbitSpeed: (rankIdx % 2 === 0 ? 1 : -1) * (2.1 + rankIdx * 0.25),
          orbitPhase: Math.atan2(dy, dx),
        };
      });
    };

    const handlePointerDown = (e: PointerEvent) => {
      if (isHidden) return;
      isPointerDown = true;
      spawnBurst(e.clientX, e.clientY);
      attractNearestButterflies(e.clientX, e.clientY);
    };

    const handlePointerMove = (e: PointerEvent) => {
      if (isHidden) return;

      // Masaüstünde hafif parallax eğim efekti (<= 8px, 10px'i geçmez)
      if (isDesktopPointer && e.pointerType === "mouse") {
        const nx = (e.clientX / Math.max(width, 1)) * 2 - 1;
        const ny = (e.clientY / Math.max(height, 1)) * 2 - 1;
        targetParallaxX = Math.max(-8, Math.min(8, -nx * 8));
        targetParallaxY = Math.max(-8, Math.min(8, -ny * 8));
      }

      // Parmak veya basılı fare sürüklenirken parıltı izi (en fazla 20 parçacık)
      if (isPointerDown || e.pointerType === "touch") {
        const now = performance.now();
        if (now - lastTrailTime >= 24) {
          lastTrailTime = now;
          spawnTrail(e.clientX, e.clientY);
        }
      }
    };

    const handlePointerUp = () => {
      isPointerDown = false;
    };

    const drawInteractiveList = (list: InteractiveParticle[], dt: number) => {
      for (let i = list.length - 1; i >= 0; i--) {
        const p = list[i];
        p.age += dt;
        if (p.age >= p.maxAge) {
          list.splice(i, 1);
          continue;
        }
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        p.vx *= 0.96;
        p.vy *= 0.96;

        const lifeRatio = 1 - p.age / p.maxAge;
        const alpha = lifeRatio * lifeRatio;

        ctx.globalAlpha = alpha * 0.28;
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.radius * 2.4, 0, Math.PI * 2);
        ctx.fill();

        ctx.globalAlpha = alpha * 0.95;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.radius * (0.65 + 0.35 * lifeRatio), 0, Math.PI * 2);
        ctx.fill();
      }
    };

    const tick = (now: number) => {
      if (isHidden) return;
      const dt = Math.min((now - lastTimestamp) / 1000, 0.08);
      lastTimestamp = now;
      elapsedSec += dt;

      // Masaüstü parallax katmanını yumuşakça güncelle
      if (isDesktopPointer && parallaxLayerRef.current) {
        currentParallaxX += (targetParallaxX - currentParallaxX) * Math.min(1, dt * 6);
        currentParallaxY += (targetParallaxY - currentParallaxY) * Math.min(1, dt * 6);
        parallaxLayerRef.current.style.transform = `translate3d(${currentParallaxX.toFixed(2)}px, ${currentParallaxY.toFixed(2)}px, 0)`;
      }

      // 1) Parıltı canvas çizimi (arka plan + dokunma patlaması + sürükleme izi)
      ctx.clearRect(0, 0, width, height);
      for (const p of particles) {
        p.y -= p.speedY * dt;
        p.x += Math.sin(elapsedSec * 0.7 + p.phase) * p.driftX * dt;

        if (p.y < -8) {
          p.y = height + 8;
          p.x = ((p.x + width * 0.37) % width + width) % width;
        }
        if (p.x < -8) p.x = width + 8;
        if (p.x > width + 8) p.x = -8;

        const alpha =
          0.12 + 0.68 * (0.5 + 0.5 * Math.sin(elapsedSec * p.twinkleSpeed + p.phase));

        // Dış yumuşak hale
        ctx.globalAlpha = alpha * 0.25;
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.radius * 2.5, 0, Math.PI * 2);
        ctx.fill();

        // Merkez parıltı
        ctx.globalAlpha = alpha;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
        ctx.fill();
      }

      drawInteractiveList(burstParticles, dt);
      drawInteractiveList(trailParticles, dt);
      ctx.globalAlpha = 1;

      // 2) Kelebeklerin yumuşak eğrisel uçuşu + dokunulan noktaya yumuşak yönelme
      const contentHalfWidth = Math.min(width * 0.44, 210);
      const centerX = width / 2;

      for (let i = 0; i < profile.butterflyCount; i++) {
        const el = butterflyRefs.current[i];
        const cfg = BUTTERFLIES[i];
        const st = butterflyStates[i];
        if (!el || !cfg || !st) continue;

        const t = (elapsedSec / cfg.durationSec + cfg.phaseOffset) % 1;
        const pos = sampleClosedSpline(cfg.waypoints, t);
        const routeX = pos.x * width;
        const routeY = pos.y * height;

        let targetX = routeX;
        let targetY = routeY;

        if (st.attraction.active) {
          const attElapsed = elapsedSec - st.attraction.startSec;
          if (attElapsed >= st.attraction.durationSec) {
            st.attraction.active = false;
          } else {
            const rampIn = smoothstep(0, 0.75, attElapsed);
            const rampOut =
              1 -
              smoothstep(
                st.attraction.durationSec - 0.85,
                st.attraction.durationSec,
                attElapsed
              );
            const blend = rampIn * rampOut;
            const orbitAngle =
              st.attraction.orbitPhase + attElapsed * st.attraction.orbitSpeed;
            const orbitX =
              st.attraction.targetX +
              Math.cos(orbitAngle) * st.attraction.orbitRadius;
            const orbitY =
              st.attraction.targetY +
              Math.sin(orbitAngle) * st.attraction.orbitRadius;

            targetX = routeX + (orbitX - routeX) * blend;
            targetY = routeY + (orbitY - routeY) * blend;
          }
        }

        if (!st.initialized) {
          st.x = targetX;
          st.y = targetY;
          const nextPos = sampleClosedSpline(cfg.waypoints, t + 0.004);
          st.angleDeg =
            (Math.atan2(
              (nextPos.y - pos.y) * height,
              (nextPos.x - pos.x) * width
            ) *
              180) /
              Math.PI +
            90;
          st.initialized = true;
        } else {
          const followFactor = Math.min(1, dt * 4.5);
          const nextX = st.x + (targetX - st.x) * followFactor;
          const nextY = st.y + (targetY - st.y) * followFactor;
          const moveDx = nextX - st.x;
          const moveDy = nextY - st.y;

          if (moveDx * moveDx + moveDy * moveDy > 0.01) {
            const desiredAngle = (Math.atan2(moveDy, moveDx) * 180) / Math.PI + 90;
            st.angleDeg = lerpAngleDeg(
              st.angleDeg,
              desiredAngle,
              Math.min(1, dt * 6)
            );
          }

          st.x = nextX;
          st.y = nextY;
        }

        // Metin alanının (orta sütun) üzerine gelince opaklığı düşür
        const distFromCenter = Math.abs(st.x - centerX);
        const textOverlapFactor =
          distFromCenter < contentHalfWidth
            ? 0.26 + (distFromCenter / contentHalfWidth) * 0.34
            : 0.84;

        el.style.transform = `translate3d(${(st.x - cfg.size / 2).toFixed(1)}px, ${(st.y - cfg.size / 2).toFixed(1)}px, 0) rotate(${st.angleDeg.toFixed(1)}deg)`;
        el.style.opacity = textOverlapFactor.toFixed(2);
      }

      rafId = window.requestAnimationFrame(tick);
    };

    const handleVisibility = () => {
      isHidden = document.hidden;
      setPaused(isHidden);
      if (isHidden) {
        isPointerDown = false;
        window.cancelAnimationFrame(rafId);
      } else {
        lastTimestamp = performance.now();
        rafId = window.requestAnimationFrame(tick);
      }
    };

    const handleResize = () => {
      resizeCanvas();
    };

    if (!isHidden) {
      rafId = window.requestAnimationFrame(tick);
    }

    document.addEventListener("visibilitychange", handleVisibility);
    window.addEventListener("resize", handleResize, { passive: true });
    window.addEventListener("pointerdown", handlePointerDown, { passive: true });
    window.addEventListener("pointermove", handlePointerMove, { passive: true });
    window.addEventListener("pointerup", handlePointerUp, { passive: true });
    window.addEventListener("pointercancel", handlePointerUp, { passive: true });

    return () => {
      window.cancelAnimationFrame(rafId);
      document.removeEventListener("visibilitychange", handleVisibility);
      window.removeEventListener("resize", handleResize);
      window.removeEventListener("pointerdown", handlePointerDown);
      window.removeEventListener("pointermove", handlePointerMove);
      window.removeEventListener("pointerup", handlePointerUp);
      window.removeEventListener("pointercancel", handlePointerUp);
    };
  }, [profile]);

  const activeButterflies = BUTTERFLIES.slice(0, profile.butterflyCount);
  const activePetals = PETALS.slice(0, profile.petalCount);
  const animationsPaused = paused || profile.reducedMotion;

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden"
    >
      {/* Masaüstü fare konumuna göre hafif parallax katmanı (<= 8px) */}
      <div
        ref={parallaxLayerRef}
        className="absolute -inset-3 will-change-transform"
      >
        {/* Yumuşak gece bahçesi ortam ışıltıları (blur filtresi olmadan radyal gradyan) */}
        <div
          className="absolute -left-24 top-0 h-80 w-80 rounded-full opacity-35"
          style={{
            background:
              "radial-gradient(circle, rgba(22,115,108,0.45) 0%, rgba(4,19,21,0) 70%)",
          }}
        />
        <div
          className="absolute -right-24 bottom-12 h-96 w-96 rounded-full opacity-30"
          style={{
            background:
              "radial-gradient(circle, rgba(242,184,198,0.28) 0%, rgba(7,21,34,0) 72%)",
          }}
        />

        {/* Yavaş dönerek süzülen çiçek yaprakları */}
        {!profile.reducedMotion && (
          <div className="absolute inset-0 overflow-hidden">
            {activePetals.map((petal) => {
              const style = {
                left: `${petal.leftPercent}%`,
                "--kb-petal-dur": `${petal.durationSec}s`,
                "--kb-petal-delay": `${petal.delaySec}s`,
                "--kb-petal-sway": `${petal.swayPx}px`,
                animationPlayState: animationsPaused ? "paused" : "running",
              } as CSSProperties;

              return (
                <div
                  key={petal.id}
                  style={style}
                  className="kb-petal-fall absolute -top-8 opacity-40"
                >
                  <PetalSvg
                    variant={petal.variant}
                    color={petal.color}
                    className="block"
                  />
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Tek canvas üzerinde arka plan parıltıları + dokunma patlaması + sürükleme izi */}
      <canvas ref={canvasRef} className="absolute inset-0 block h-full w-full" />

      {/* Sürekli süzülen SVG kelebekler */}
      <div className="absolute inset-0 overflow-hidden">
        {activeButterflies.map((b, idx) => (
          <div
            key={b.id}
            ref={(node) => {
              butterflyRefs.current[idx] = node;
            }}
            style={{
              width: `${b.size}px`,
              height: `${b.size}px`,
              willChange: profile.reducedMotion ? "auto" : "transform, opacity",
              transition: "opacity 220ms linear",
            }}
            className="absolute left-0 top-0"
          >
            <ButterflySvg
              palette={b.palette}
              flapDurationMs={b.flapDurationMs}
              flapDelayMs={b.flapDelayMs}
              paused={animationsPaused}
              className="h-full w-full"
            />
          </div>
        ))}
      </div>
    </div>
  );
}
