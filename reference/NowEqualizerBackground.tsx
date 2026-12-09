/**
 * NowEqualizerBackground.tsx — NOW行の背景グライコ（参考実装）
 *
 * SPEC.md §10.2 の確定パラメータ：
 * - 42本のバー、青→紫→ピンクのグラデーション
 * - BPM約132の4つ打ちビートに合わせて弾む
 * - 濃さは控えめ：ライト不透明度0.16 / ダーク0.21
 *   （当初の半分、さらにその半分まで薄くして確定した濃さ。濃くしない）
 * - 行の一番奥の背景レイヤー。時間・グループ名・NOWバッジは
 *   呼び出し側が position:relative + z-index で手前に固定する
 * - prefers-reduced-motion では静止画1枚を描いて止める
 *
 * 使い方：
 *   <div className="relative overflow-hidden rounded-xl">
 *     <NowEqualizerBackground dark={dark} />
 *     <div className="relative z-[1]">...時間・名前・NOWバッジ...</div>
 *   </div>
 */

import { useEffect, useRef } from "react";

const BARS = 42;
const BPM = 132;
const BEAT_MS = 60000 / BPM;

export function NowEqualizerBackground({ dark }: { dark: boolean }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const resize = () => {
      const rect = canvas.parentElement?.getBoundingClientRect();
      if (!rect) return;
      canvas.width = rect.width * 2;
      canvas.height = rect.height * 2;
    };
    resize();
    window.addEventListener("resize", resize);

    const reduceMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;

    let raf = 0;
    const draw = (time: number) => {
      const w = canvas.width;
      const h = canvas.height;
      const phase = (time % BEAT_MS) / BEAT_MS;
      const beat = Math.pow(1 - phase, 2.2); // 4つ打ちの跳ね

      // 背景グラデーション
      const g = ctx.createLinearGradient(0, 0, w, 0);
      if (dark) {
        g.addColorStop(0, "#0b1026");
        g.addColorStop(0.5, "#1b1035");
        g.addColorStop(1, "#2a0f2e");
      } else {
        g.addColorStop(0, "#f8fbff");
        g.addColorStop(0.5, "#fcfaff");
        g.addColorStop(1, "#fffafd");
      }
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, w, h);

      // ビートのフラッシュ（弱め）
      ctx.fillStyle = `rgba(255,120,200,${beat * (dark ? 0.04 : 0.025)})`;
      ctx.fillRect(0, 0, w, h);

      // グライコのバー
      const barWidth = w / BARS;
      for (let i = 0; i < BARS; i++) {
        const v =
          (Math.abs(Math.sin(time * 0.006 + i * 0.9)) * 0.5 +
            Math.abs(Math.sin(time * 0.011 + i * 2.3)) * 0.5) *
            0.65 +
          beat * 0.45;
        const barHeight = h * 0.1 + Math.min(v, 1.15) * h * 0.66;
        const hue = 200 + (i / BARS) * 135; // 青→紫→ピンク
        ctx.fillStyle = `hsla(${hue},90%,${dark ? 64 : 54}%,${
          dark ? 0.21 : 0.16
        })`;
        if (dark) {
          ctx.shadowColor = `hsla(${hue},95%,70%,.45)`;
          ctx.shadowBlur = 4;
        }
        const x = i * barWidth + barWidth * 0.2;
        const width = barWidth * 0.6;
        ctx.beginPath();
        if (ctx.roundRect) {
          ctx.roundRect(x, h - barHeight, width, barHeight, 4);
        } else {
          ctx.rect(x, h - barHeight, width, barHeight);
        }
        ctx.fill();
      }
      ctx.shadowBlur = 0;

      if (!reduceMotion) {
        raf = requestAnimationFrame(draw);
      }
    };
    raf = requestAnimationFrame(draw);

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", resize);
    };
  }, [dark]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="absolute inset-0 h-full w-full"
    />
  );
}
