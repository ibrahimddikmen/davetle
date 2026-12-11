"use client";

import { useEffect, useRef, useState } from "react";
import { SageLeafSvg, WhitePetalSvg } from "./Ornaments";

interface LeafState {
  id: number;
  kind: "petal0" | "petal1" | "sage";
  size: number;
  x: number; // px
  y: number; // px
  vy: number; // px/sec
  swayAmp: number; // px
  swayFreq: number; // rad/sec
  swayPhase: number;
  angle: number; // deg
  vAngle: number; // deg/sec
  boostVx: number; // px/sec (rüzgar itişi)
  boostSpin: number; // deg/sec
  baseOpacity: number;
  staticXRatio: number;
  staticYRatio: number;
}

interface DewParticle {
  xRatio: number;
  yRatio: number;
  radius: number;
  phase: number;
  speed: number;
  color: string;
  maxAlpha: number;
}

interface RippleEffect {
  x: number;
  y: number;
  createdAt: number;
  durationMs: number;
  maxRadius: number;
}

interface BurstSpeck {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  color: string;
  createdAt: number;
  durationMs: number;
}

interface TrailPoint {
  x: number;
  y: number;
  createdAt: number;
}

const LEAF_SPECS: Array<{
  kind: LeafState["kind"];
  size: number;
  xRatio: number;
  yRatio: number;
  vy: number;
  swayAmp: number;
  swayFreq: number;
  baseOpacity: number;
  staticXRatio: number;
  staticYRatio: number;
}> = [
  { kind: "petal0", size: 22, xRatio: 0.1, yRatio: 0.12, vy: 14, swayAmp: 18, swayFreq: 0.7, baseOpacity: 0.85, staticXRatio: 0.08, staticYRatio: 0.16 },
  { kind: "sage", size: 24, xRatio: 0.86, yRatio: 0.22, vy: 12, swayAmp: 16, swayFreq: 0.6, baseOpacity: 0.78, staticXRatio: 0.9, staticYRatio: 0.2 },
  { kind: "petal1", size: 18, xRatio: 0.24, yRatio: 0.45, vy: 16, swayAmp: 22, swayFreq: 0.85, baseOpacity: 0.8, staticXRatio: 0.07, staticYRatio: 0.48 },
  { kind: "petal0", size: 25, xRatio: 0.74, yRatio: 0.58, vy: 13, swayAmp: 15, swayFreq: 0.65, baseOpacity: 0.88, staticXRatio: 0.91, staticYRatio: 0.54 },
  { kind: "sage", size: 20, xRatio: 0.46, yRatio: 0.08, vy: 15, swayAmp: 20, swayFreq: 0.75, baseOpacity: 0.74, staticXRatio: 0.11, staticYRatio: 0.78 },
  { kind: "petal1", size: 21, xRatio: 0.62, yRatio: 0.78, vy: 14, swayAmp: 17, swayFreq: 0.72, baseOpacity: 0.82, staticXRatio: 0.88, staticYRatio: 0.82 },
  { kind: "petal0", size: 17, xRatio: 0.36, yRatio: 0.68, vy: 11, swayAmp: 14, swayFreq: 0.58, baseOpacity: 0.75, staticXRatio: 0.14, staticYRatio: 0.34 },
  { kind: "sage", size: 23, xRatio: 0.91, yRatio: 0.38, vy: 13, swayAmp: 19, swayFreq: 0.68, baseOpacity: 0.76, staticXRatio: 0.85, staticYRatio: 0.38 },
  { kind: "petal1", size: 20, xRatio: 0.16, yRatio: 0.88, vy: 15, swayAmp: 16, swayFreq: 0.8, baseOpacity: 0.84, staticXRatio: 0.12, staticYRatio: 0.9 },
];

function createDewParticles(count: number): DewParticle[] {
  const colors = ["#FFFFFF", "#FFFBF2", "#EFE2CA", "#C5A880"];
  const list: DewParticle[] = [];
  for (let i = 0; i < count; i++) {
    // Deterministik dağılım (hydration & görsel denge için)
    const s1 = Math.sin(i * 12.9898 + 1.23) * 43758.5453;
    const s2 = Math.sin(i * 78.233 + 4.56) * 43758.5453;
    const s3 = Math.sin(i * 39.425 + 7.89) * 43758.5453;
    const r1 = s1 - Math.floor(s1);
    const r2 = s2 - Math.floor(s2);
    const r3 = s3 - Math.floor(s3);

    list.push({
      xRatio: r1,
      yRatio: r2,
      radius: 1.0 + r3 * 1.4,
      phase: r1 * Math.PI * 2,
      speed: 0.6 + r2 * 1.1,
      color: colors[i % colors.length],
      maxAlpha: 0.32 + r3 * 0.45,
    });
  }
  return list;
}

function isInteractiveElement(target: EventTarget | null): boolean {
  if (!(target instanceof Element)) return false;
  return Boolean(
    target.closest("button, a, input, textarea, select, label, [role='button']")
  );
}

export default function MorningDewBackground({
  reducedMotion,
}: {
  reducedMotion: boolean;
}) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const leafRefs = useRef<Array<HTMLDivElement | null>>([]);
  const beamsLayerRef = useRef<HTMLDivElement | null>(null);
  const silhouetteLayerRef = useRef<HTMLDivElement | null>(null);

  const [isSmallScreen, setIsSmallScreen] = useState(false);

  const leavesRef = useRef<LeafState[]>([]);
  const dewRef = useRef<DewParticle[]>([]);
  const ripplesRef = useRef<RippleEffect[]>([]);
  const specksRef = useRef<BurstSpeck[]>([]);
  const trailRef = useRef<TrailPoint[]>([]);
  const isPointerDownRef = useRef(false);
  const parallaxTargetRef = useRef({ x: 0, y: 0 });
  const parallaxCurrentRef = useRef({ x: 0, y: 0 });

  useEffect(() => {
    const checkSize = () => {
      setIsSmallScreen(window.innerWidth < 480);
    };
    checkSize();
    window.addEventListener("resize", checkSize);
    return () => window.removeEventListener("resize", checkSize);
  }, []);

  const visibleLeafCount = isSmallScreen ? 6 : 9;
  const visibleDewCount = isSmallScreen ? 25 : 45;

  useEffect(() => {
    dewRef.current = createDewParticles(visibleDewCount);
  }, [visibleDewCount]);

  useEffect(() => {
    const w = window.innerWidth;
    const h = window.innerHeight;

    leavesRef.current = LEAF_SPECS.slice(0, visibleLeafCount).map((spec, idx) => ({
      id: idx,
      kind: spec.kind,
      size: spec.size,
      x: spec.xRatio * w,
      y: spec.yRatio * h,
      vy: spec.vy,
      swayAmp: spec.swayAmp,
      swayFreq: spec.swayFreq,
      swayPhase: idx * 1.15,
      angle: (idx * 37) % 360,
      vAngle: (idx % 2 === 0 ? 1 : -1) * (10 + (idx % 4) * 3),
      boostVx: 0,
      boostSpin: 0,
      baseOpacity: spec.baseOpacity,
      staticXRatio: spec.staticXRatio,
      staticYRatio: spec.staticYRatio,
    }));
  }, [visibleLeafCount]);

  // Ana animasyon döngüsü + canvas + yaprak + parallax
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let width = window.innerWidth;
    let height = window.innerHeight;

    const resizeCanvas = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resizeCanvas();
    window.addEventListener("resize", resizeCanvas);

    // Reduced motion açıkken statik çizim yap ve döngüyü başlatma
    if (reducedMotion) {
      ctx.clearRect(0, 0, width, height);
      for (const p of dewRef.current) {
        ctx.globalAlpha = p.maxAlpha * 0.65;
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.arc(p.xRatio * width, p.yRatio * height, p.radius, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;

      leavesRef.current.forEach((leaf, idx) => {
        const node = leafRefs.current[idx];
        if (!node) return;
        const sx = leaf.staticXRatio * width;
        const sy = leaf.staticYRatio * height;
        node.style.transform = `translate3d(${sx}px, ${sy}px, 0) rotate(${leaf.angle}deg)`;
        node.style.opacity = String(leaf.baseOpacity * 0.7);
      });

      return () => {
        window.removeEventListener("resize", resizeCanvas);
      };
    }

    let rafId = 0;
    let lastTime = performance.now();
    let elapsedSec = 0;

    const tick = (now: number) => {
      if (document.hidden) {
        rafId = 0;
        return;
      }

      const dt = Math.min((now - lastTime) / 1000, 0.08);
      lastTime = now;
      elapsedSec += dt;

      // 1. Masaüstü hafif parallax (10px sınırı)
      const pTarget = parallaxTargetRef.current;
      const pCur = parallaxCurrentRef.current;
      pCur.x += (pTarget.x - pCur.x) * Math.min(1, dt * 4.5);
      pCur.y += (pTarget.y - pCur.y) * Math.min(1, dt * 4.5);

      if (beamsLayerRef.current) {
        beamsLayerRef.current.style.transform = `translate3d(${(pCur.x * 0.5).toFixed(2)}px, ${(pCur.y * 0.5).toFixed(2)}px, 0)`;
      }
      if (silhouetteLayerRef.current) {
        silhouetteLayerRef.current.style.transform = `translate3d(${(pCur.x * 0.9).toFixed(2)}px, ${(pCur.y * 0.45).toFixed(2)}px, 0)`;
      }

      // 2. Yaprakları güncelle (DOM transform + opacity)
      const centerColHalf = Math.min(width * 0.46, 205);
      const centerX = width / 2;

      leavesRef.current.forEach((leaf, idx) => {
        const node = leafRefs.current[idx];
        if (!node) return;

        leaf.y += leaf.vy * dt;
        leaf.x += leaf.boostVx * dt;
        leaf.boostVx *= Math.pow(0.18, dt);
        leaf.boostSpin *= Math.pow(0.22, dt);

        leaf.angle = (leaf.angle + (leaf.vAngle + leaf.boostSpin) * dt) % 360;

        if (leaf.y > height + 40) {
          leaf.y = -36;
          leaf.x = ((idx * 0.17 + (elapsedSec * 0.03) % 1) % 0.92 + 0.04) * width;
          leaf.boostVx = 0;
          leaf.boostSpin = 0;
        }
        if (leaf.x < -50) leaf.x = width + 30;
        if (leaf.x > width + 50) leaf.x = -30;

        const swayX =
          Math.sin(elapsedSec * leaf.swayFreq + leaf.swayPhase) * leaf.swayAmp;
        const drawX = leaf.x + swayX + pCur.x * 0.65;
        const drawY = leaf.y + pCur.y * 0.65;

        // Metin sütunu üzerinden geçerken opaklığı düşür
        const inTextColumn =
          Math.abs(drawX + leaf.size * 0.5 - centerX) < centerColHalf &&
          drawY > height * 0.12 &&
          drawY < height * 0.88;
        const targetOpacity = inTextColumn
          ? leaf.baseOpacity * 0.3
          : leaf.baseOpacity;

        node.style.transform = `translate3d(${drawX.toFixed(1)}px, ${drawY.toFixed(1)}px, 0) rotate(${leaf.angle.toFixed(1)}deg)`;
        node.style.opacity = targetOpacity.toFixed(2);
      });

      // 3. Canvas çizimi: Sabah çiği + halkalar + zerreler + sürükleme izi
      ctx.clearRect(0, 0, width, height);

      // Sabah çiği parıltıları
      for (const p of dewRef.current) {
        const wave = 0.5 + 0.5 * Math.sin(elapsedSec * p.speed + p.phase);
        const alpha = p.maxAlpha * (0.18 + 0.82 * wave * wave);
        const px = p.xRatio * width + pCur.x * 0.35;
        const py = p.yRatio * height + pCur.y * 0.35;

        ctx.globalAlpha = alpha;
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.arc(px, py, p.radius, 0, Math.PI * 2);
        ctx.fill();
      }

      // İpek kurdele / ışık sürükleme izi (en fazla 20 nokta)
      trailRef.current = trailRef.current.filter(
        (pt) => now - pt.createdAt < 460
      );
      const trail = trailRef.current;
      if (trail.length > 1) {
        ctx.lineCap = "round";
        ctx.lineJoin = "round";
        for (let i = 1; i < trail.length; i++) {
          const prev = trail[i - 1];
          const curr = trail[i];
          const ageRatio = 1 - (now - curr.createdAt) / 460;
          if (ageRatio <= 0) continue;

          ctx.globalAlpha = ageRatio * 0.42;
          ctx.strokeStyle = "#C5A880";
          ctx.lineWidth = 1.1 + ageRatio * 2.1;
          ctx.beginPath();
          ctx.moveTo(prev.x, prev.y);
          ctx.lineTo(curr.x, curr.y);
          ctx.stroke();
        }
      }

      // Dokunma halkaları (en fazla 6 aktif halka)
      ripplesRef.current = ripplesRef.current.filter(
        (r) => now - r.createdAt < r.durationMs
      );
      for (const r of ripplesRef.current) {
        const progress = (now - r.createdAt) / r.durationMs;
        const eased = 1 - Math.pow(1 - progress, 3);
        const radius = 6 + eased * r.maxRadius;
        const alpha = (1 - progress) * 0.55;

        ctx.globalAlpha = alpha;
        ctx.strokeStyle = "#C5A880";
        ctx.lineWidth = 1.25;
        ctx.beginPath();
        ctx.arc(r.x, r.y, radius, 0, Math.PI * 2);
        ctx.stroke();
      }

      // Minik zerreler (dokunma & yaprak kıvılcımları)
      specksRef.current = specksRef.current.filter(
        (s) => now - s.createdAt < s.durationMs
      );
      for (const s of specksRef.current) {
        const progress = (now - s.createdAt) / s.durationMs;
        const sx = s.x + s.vx * progress;
        const sy = s.y + s.vy * progress;
        const alpha = (1 - progress) * 0.85;

        ctx.globalAlpha = alpha;
        ctx.fillStyle = s.color;
        ctx.beginPath();
        ctx.arc(sx, sy, s.size * (1 - progress * 0.35), 0, Math.PI * 2);
        ctx.fill();
      }

      ctx.globalAlpha = 1;
      rafId = window.requestAnimationFrame(tick);
    };

    const startLoop = () => {
      if (rafId || document.hidden) return;
      lastTime = performance.now();
      rafId = window.requestAnimationFrame(tick);
    };

    const handleVisibility = () => {
      if (document.hidden) {
        if (rafId) {
          window.cancelAnimationFrame(rafId);
          rafId = 0;
        }
      } else {
        startLoop();
      }
    };

    startLoop();
    document.addEventListener("visibilitychange", handleVisibility);

    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      window.removeEventListener("resize", resizeCanvas);
      document.removeEventListener("visibilitychange", handleVisibility);
    };
  }, [reducedMotion]);

  // Etkileşimler: dokunma halkası, yaprak rüzgarı, sürükleme izi, masaüstü parallax
  useEffect(() => {
    if (reducedMotion) return;

    const isDesktopFine =
      window.matchMedia("(pointer: fine)").matches && window.innerWidth >= 768;

    const spawnBurst = (x: number, y: number, count: number, goldOnly: boolean) => {
      const now = performance.now();
      const colors = goldOnly
        ? ["#C5A880", "#E5D3B3", "#D8BC8E"]
        : ["#FFFFFF", "#C5A880", "#7A8B76"];

      for (let i = 0; i < count; i++) {
        const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.5;
        const dist = goldOnly ? 26 + Math.random() * 28 : 16 + Math.random() * 20;
        specksRef.current.push({
          x,
          y,
          vx: Math.cos(angle) * dist,
          vy: Math.sin(angle) * dist - (goldOnly ? 6 : 10),
          size: goldOnly ? 1.8 + Math.random() * 1.4 : 1.5 + Math.random() * 1.2,
          color: colors[i % colors.length],
          createdAt: now,
          durationMs: 700,
        });
      }
      if (specksRef.current.length > 48) {
        specksRef.current = specksRef.current.slice(-48);
      }
    };

    const handlePointerDown = (e: PointerEvent) => {
      isPointerDownRef.current = true;
      const now = performance.now();
      trailRef.current.push({ x: e.clientX, y: e.clientY, createdAt: now });
      if (trailRef.current.length > 20) {
        trailRef.current = trailRef.current.slice(-20);
      }

      // Önce süzülen bir yaprağa dokunulup dokunulmadığını kontrol et
      let hitLeaf: LeafState | null = null;
      let minDist = Infinity;

      leavesRef.current.forEach((leaf, idx) => {
        const node = leafRefs.current[idx];
        if (!node) return;
        const rect = node.getBoundingClientRect();
        const cx = rect.left + rect.width / 2;
        const cy = rect.top + rect.height / 2;
        const dist = Math.hypot(e.clientX - cx, e.clientY - cy);
        if (dist <= Math.max(24, rect.width * 0.9) && dist < minDist) {
          minDist = dist;
          hitLeaf = leaf;
        }
      });

      if (hitLeaf) {
        const targetLeaf = hitLeaf as LeafState;
        const dir = e.clientX < window.innerWidth / 2 ? 1 : -1;
        targetLeaf.boostVx = dir * (135 + Math.random() * 45);
        targetLeaf.boostSpin = dir * 240;
        spawnBurst(e.clientX, e.clientY, 7, true);
        return;
      }

      // Etkileşimli buton/form alanı değilse boş alanda halka oluştur
      if (!isInteractiveElement(e.target)) {
        ripplesRef.current.push({
          x: e.clientX,
          y: e.clientY,
          createdAt: now,
          durationMs: 900,
          maxRadius: 46,
        });
        if (ripplesRef.current.length > 6) {
          ripplesRef.current = ripplesRef.current.slice(-6);
        }
        spawnBurst(e.clientX, e.clientY, 3, false);
      }
    };

    const handlePointerMove = (e: PointerEvent) => {
      // Masaüstü hafif parallax (max ±8px, 10px sınırının altında)
      if (isDesktopFine && e.pointerType === "mouse") {
        const nx = (e.clientX / window.innerWidth - 0.5) * 2;
        const ny = (e.clientY / window.innerHeight - 0.5) * 2;
        parallaxTargetRef.current = {
          x: Math.max(-8, Math.min(8, nx * 8)),
          y: Math.max(-8, Math.min(8, ny * 8)),
        };
      }

      // Sürükleme izi (en fazla 20 nokta)
      if (isPointerDownRef.current) {
        const now = performance.now();
        const last = trailRef.current[trailRef.current.length - 1];
        if (!last || Math.hypot(e.clientX - last.x, e.clientY - last.y) > 6) {
          trailRef.current.push({ x: e.clientX, y: e.clientY, createdAt: now });
          if (trailRef.current.length > 20) {
            trailRef.current = trailRef.current.slice(-20);
          }
        }
      }
    };

    const handlePointerUp = () => {
      isPointerDownRef.current = false;
    };

    window.addEventListener("pointerdown", handlePointerDown, { passive: true });
    window.addEventListener("pointermove", handlePointerMove, { passive: true });
    window.addEventListener("pointerup", handlePointerUp, { passive: true });
    window.addEventListener("pointercancel", handlePointerUp, { passive: true });

    return () => {
      window.removeEventListener("pointerdown", handlePointerDown);
      window.removeEventListener("pointermove", handlePointerMove);
      window.removeEventListener("pointerup", handlePointerUp);
      window.removeEventListener("pointercancel", handlePointerUp);
    };
  }, [reducedMotion]);

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden"
    >
      {/* 1. Gün Işığı Hüzmeleri (SVG linearGradient, CSS blur yok) */}
      <div
        ref={beamsLayerRef}
        className="absolute -inset-4 will-change-transform"
      >
        <svg
          viewBox="0 0 1000 1000"
          preserveAspectRatio="none"
          className="h-full w-full"
        >
          <defs>
            <linearGradient id="sc-beam-1" x1="0%" y1="0%" x2="80%" y2="100%">
              <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.65" />
              <stop offset="45%" stopColor="#F5EAD6" stopOpacity="0.24" />
              <stop offset="100%" stopColor="#F3EFEA" stopOpacity="0" />
            </linearGradient>
            <linearGradient id="sc-beam-2" x1="10%" y1="0%" x2="90%" y2="95%">
              <stop offset="0%" stopColor="#FFFDF8" stopOpacity="0.55" />
              <stop offset="50%" stopColor="#EBD9BC" stopOpacity="0.18" />
              <stop offset="100%" stopColor="#F3EFEA" stopOpacity="0" />
            </linearGradient>
            <linearGradient id="sc-beam-3" x1="0%" y1="10%" x2="100%" y2="85%">
              <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.42" />
              <stop offset="60%" stopColor="#EFE3CE" stopOpacity="0.14" />
              <stop offset="100%" stopColor="#FAF9F6" stopOpacity="0" />
            </linearGradient>
          </defs>

          <polygon
            points="-80,0 240,0 780,1000 320,1000"
            fill="url(#sc-beam-1)"
            className={reducedMotion ? "opacity-60" : "sc-beam-breathe-1"}
          />
          <polygon
            points="160,0 410,0 980,1000 620,1000"
            fill="url(#sc-beam-2)"
            className={reducedMotion ? "opacity-50" : "sc-beam-breathe-2"}
          />
          <polygon
            points="0,80 120,0 520,1000 180,1000"
            fill="url(#sc-beam-3)"
            className={reducedMotion ? "opacity-45" : "sc-beam-breathe-3"}
          />
        </svg>
      </div>

      {/* 2. Sabah Çiği Parıltıları, Halkalar ve Sürükleme İzi (Tek Canvas) */}
      <canvas
        ref={canvasRef}
        className="absolute inset-0 block h-full w-full"
      />

      {/* 3. Altta Yarı Saydam Katmanlı Tepe / Botanik Silueti */}
      <div
        ref={silhouetteLayerRef}
        className="absolute inset-x-0 -bottom-2 h-40 will-change-transform sm:h-48"
      >
        <svg
          viewBox="0 0 1200 220"
          preserveAspectRatio="none"
          className="h-full w-full"
        >
          <path
            d="M0,150 C220,95 420,175 680,130 C920,88 1060,138 1200,108 L1200,220 L0,220 Z"
            fill="#7A8B76"
            fillOpacity="0.06"
          />
          <path
            d="M0,175 C280,135 510,192 790,152 C980,126 1110,165 1200,145 L1200,220 L0,220 Z"
            fill="#C5A880"
            fillOpacity="0.08"
          />
          <path
            d="M0,192 C240,168 540,206 860,178 C1030,164 1140,188 1200,178 L1200,220 L0,220 Z"
            fill="#7A8B76"
            fillOpacity="0.09"
          />
        </svg>
      </div>

      {/* 4. Süzülen Beyaz Çiçek Yaprakları ve Adaçayı Yaprakları */}
      {LEAF_SPECS.slice(0, visibleLeafCount).map((spec, idx) => (
        <div
          key={idx}
          ref={(el) => {
            leafRefs.current[idx] = el;
          }}
          style={{
            width: `${spec.size}px`,
            height: `${spec.size}px`,
          }}
          className="absolute left-0 top-0 will-change-transform"
        >
          {spec.kind === "sage" ? (
            <SageLeafSvg className="h-full w-full" />
          ) : (
            <WhitePetalSvg
              variant={spec.kind === "petal1" ? 1 : 0}
              className="h-full w-full"
            />
          )}
        </div>
      ))}
    </div>
  );
}
