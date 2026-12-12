"use client";
import { useEffect, useRef } from "react";

/* A short confetti burst on a full-screen canvas. Re-fires whenever `trigger` changes. */
export default function Confetti({ trigger }) {
  const ref = useRef(null);
  useEffect(() => {
    if (!trigger) return;
    const cv = ref.current; if (!cv) return;
    const reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduce) return;
    const ctx = cv.getContext("2d");
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    cv.width = window.innerWidth * dpr; cv.height = window.innerHeight * dpr;
    cv.style.width = window.innerWidth + "px"; cv.style.height = window.innerHeight + "px";
    ctx.scale(dpr, dpr);
    const colors = ["#2F7A63", "#7FB49F", "#D4E6DD", "#C7CBD2", "#A8763F", "#3D7FA6"];
    const W = window.innerWidth, H = window.innerHeight;
    const bits = [];
    for (let i = 0; i < 90; i++) {
      bits.push({
        x: W / 2 + (Math.random() - 0.5) * 220, y: H * 0.42,
        vx: (Math.random() - 0.5) * 11, vy: -7 - Math.random() * 11,
        s: 5 + Math.random() * 7, r: Math.random() * Math.PI,
        vr: (Math.random() - 0.5) * 0.3, c: colors[(Math.random() * colors.length) | 0],
        shape: Math.random() > 0.45 ? "rect" : "circle"
      });
    }
    let frame = 0, raf;
    const tick = () => {
      frame++;
      ctx.clearRect(0, 0, W, H);
      bits.forEach((b) => {
        b.vy += 0.32; b.x += b.vx; b.y += b.vy; b.r += b.vr; b.vx *= 0.995;
        ctx.save(); ctx.translate(b.x, b.y); ctx.rotate(b.r);
        ctx.fillStyle = b.c; ctx.globalAlpha = Math.max(0, 1 - frame / 150);
        if (b.shape === "rect") ctx.fillRect(-b.s / 2, -b.s / 2, b.s, b.s * 0.62);
        else { ctx.beginPath(); ctx.arc(0, 0, b.s / 2, 0, 7); ctx.fill(); }
        ctx.restore();
      });
      if (frame < 150) raf = requestAnimationFrame(tick);
      else ctx.clearRect(0, 0, W, H);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [trigger]);
  return <canvas className="confetti" ref={ref} aria-hidden="true" />;
}
