import React, { useMemo } from "react";
import {
  AbsoluteFill,
  Audio,
  Img,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
  Easing,
} from "remotion";
import { loadFont as loadCairo } from "@remotion/google-fonts/Cairo";
import { loadFont as loadAmiri } from "@remotion/google-fonts/Amiri";
import strokesRaw from "../../public/scenes/strokes_v2.json";
import { V2_NODES, WORLD_W, WORLD_H, V2Node } from "./v2Data";

const { fontFamily: cairoFont } = loadCairo("normal", {
  weights: ["700", "800"],
  subsets: ["arabic"],
});
const { fontFamily: amiriFont } = loadAmiri("normal", {
  weights: ["700"],
  subsets: ["arabic"],
});

interface StrokeItem {
  p: [number, number][];
  l: number;
}
interface AssetStrokes {
  w: number;
  h: number;
  strokes: StrokeItem[];
}
const STROKES_DB = strokesRaw as Record<string, AssetStrokes>;

const HAND_NIB_X = 91;
const HAND_NIB_Y = 150;
const HAND_SIZE = 430;
const ZOOM_OUT_START = 287.2;

function lerp(a: number, b: number, t: number) {
  return a + (b - a) * t;
}
function clamp01(t: number) {
  return Math.max(0, Math.min(1, t));
}

function strokeToPath(pts: [number, number][]): string {
  if (!pts || pts.length === 0) return "";
  let d = `M ${pts[0][0]} ${pts[0][1]}`;
  for (let i = 1; i < pts.length; i++) {
    d += ` L ${pts[i][0]} ${pts[i][1]}`;
  }
  return d;
}

function sampleStrokeTip(strokes: StrokeItem[], progress: number): [number, number] {
  if (!strokes || strokes.length === 0) return [500, 500];
  let total = 0;
  for (const s of strokes) total += s.l;
  let target = clamp01(progress) * total;

  for (const s of strokes) {
    if (target <= s.l || s === strokes[strokes.length - 1]) {
      const frac = s.l > 0 ? clamp01(target / s.l) : 1;
      const pts = s.p;
      if (pts.length === 1) return pts[0];
      let segTotal = 0;
      const segLens: number[] = [];
      for (let i = 0; i < pts.length - 1; i++) {
        const sl = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1]);
        segLens.push(sl);
        segTotal += sl;
      }
      let segTarget = frac * segTotal;
      for (let i = 0; i < segLens.length; i++) {
        if (segTarget <= segLens[i] || i === segLens.length - 1) {
          const sf = segLens[i] > 0 ? clamp01(segTarget / segLens[i]) : 1;
          return [
            lerp(pts[i][0], pts[i + 1][0], sf),
            lerp(pts[i][1], pts[i + 1][1], sf),
          ];
        }
        segTarget -= segLens[i];
      }
      return pts[pts.length - 1];
    }
    target -= s.l;
  }
  return [500, 500];
}

function getNodeCenter(n: V2Node) {
  return {
    cx: n.x + n.w / 2,
    cy: n.y + n.h / 2 + (n.camOffsetY ?? 45),
  };
}

function getArrowCurve(a: V2Node, b: V2Node) {
  const ax = a.x + a.w / 2;
  const ay = a.y + a.h / 2;
  const bx = b.x + b.w / 2;
  const by = b.y + b.h / 2;
  const dx = bx - ax;
  const dy = by - ay;
  const dist = Math.hypot(dx, dy) || 1;
  const ux = dx / dist;
  const uy = dy / dist;

  const padA = Math.min(a.w, a.h) * 0.44;
  const padB = Math.min(b.w, b.h) * 0.44;
  const x1 = ax + ux * padA;
  const y1 = ay + uy * padA;
  const x2 = bx - ux * padB;
  const y2 = by - uy * padB;
  const mx = (x1 + x2) / 2 - uy * 90;
  const my = (y1 + y2) / 2 + ux * 90;
  return { x1, y1, mx, my, x2, y2, d: `M ${x1} ${y1} Q ${mx} ${my} ${x2} ${y2}` };
}

function sampleQuad(x1: number, y1: number, mx: number, my: number, x2: number, y2: number, t: number) {
  const u = 1 - t;
  return {
    x: u * u * x1 + 2 * u * t * mx + t * t * x2,
    y: u * u * y1 + 2 * u * t * my + t * t * y2,
  };
}

export const QaryatProV2: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps, width, height } = useVideoConfig();
  const sec = frame / fps;

  let activeIdx = 0;
  for (let i = 0; i < V2_NODES.length; i++) {
    if (sec >= V2_NODES[i].camStartSec) activeIdx = i;
  }

  const camera = useMemo(() => {
    if (sec >= ZOOM_OUT_START) {
      const lastC = getNodeCenter(V2_NODES[V2_NODES.length - 1]);
      const t = Easing.inOut(Easing.cubic)(clamp01((sec - ZOOM_OUT_START) / 5.5));
      const targetScale = Math.min(width / (WORLD_W + 180), height / (WORLD_H + 220));
      return {
        cx: lerp(lastC.cx, WORLD_W / 2, t),
        cy: lerp(lastC.cy, WORLD_H / 2 + 40, t),
        scale: lerp(V2_NODES[V2_NODES.length - 1].camZoom ?? 1.0, targetScale, t),
      };
    }

    const curr = V2_NODES[activeIdx];
    const currC = getNodeCenter(curr);
    const currScale = curr.camZoom ?? 1.05;

    if (activeIdx === 0) {
      const t = Easing.out(Easing.cubic)(clamp01(sec / 0.9));
      return { cx: currC.cx, cy: currC.cy, scale: lerp(1.14, currScale, t) };
    }

    const prev = V2_NODES[activeIdx - 1];
    const prevC = getNodeCenter(prev);
    const prevScale = prev.camZoom ?? 1.05;
    const panDur = 1.05;
    const local = sec - curr.camStartSec;

    if (local < panDur) {
      const t = Easing.inOut(Easing.cubic)(clamp01(local / panDur));
      const dip = Math.sin(t * Math.PI) * 0.16;
      return {
        cx: lerp(prevC.cx, currC.cx, t),
        cy: lerp(prevC.cy, currC.cy, t),
        scale: lerp(prevScale, currScale, t) - dip,
      };
    }

    return { cx: currC.cx, cy: currC.cy, scale: currScale };
  }, [sec, activeIdx, width, height]);

  const hand = useMemo(() => {
    if (sec >= ZOOM_OUT_START) {
      if (sec >= 292.8 && sec <= 299.2) {
        const t = clamp01((sec - 292.8) / 5.8);
        return {
          wx: lerp(WORLD_W * 0.78, WORLD_W * 0.22, t),
          wy: WORLD_H - 125 + Math.sin(frame * 0.9) * 14,
          opacity: 1,
          angle: -2,
        };
      }
      return { wx: WORLD_W / 2, wy: WORLD_H / 2, opacity: 0, angle: 0 };
    }

    const node = V2_NODES[activeIdx];

    if (activeIdx > 0 && node.connectFromPrev && sec < node.drawStartSec) {
      const prev = V2_NODES[activeIdx - 1];
      const arr = getArrowCurve(prev, node);
      const t = clamp01((sec - node.camStartSec) / Math.max(0.5, node.drawStartSec - node.camStartSec));
      const pt = sampleQuad(arr.x1, arr.y1, arr.mx, arr.my, arr.x2, arr.y2, t);
      return { wx: pt.x, wy: pt.y, opacity: 1, angle: -4 };
    }

    const inkEnd = node.drawStartSec + node.drawDurSec;
    if (sec >= node.drawStartSec && sec <= inkEnd) {
      const t = clamp01((sec - node.drawStartSec) / node.drawDurSec);
      const asset = STROKES_DB[node.assetId];
      const [nx, ny] = sampleStrokeTip(asset?.strokes || [], t);
      return {
        wx: node.x + (nx / 1000) * node.w + Math.sin(frame * 0.9) * 3,
        wy: node.y + (ny / 1000) * node.h + Math.cos(frame * 1.1) * 3,
        opacity: 1,
        angle: Math.sin(frame * 0.5) * 4,
      };
    }

    if (node.redCrossStartSec && sec >= node.redCrossStartSec && sec <= node.redCrossStartSec + 1.4) {
      const localX = sec - node.redCrossStartSec;
      if (localX < 0.7) {
        const t = clamp01(localX / 0.7);
        return {
          wx: node.x + lerp(0.18, 0.82, t) * node.w,
          wy: node.y + lerp(0.18, 0.82, t) * node.h,
          opacity: 1,
          angle: -8,
        };
      } else {
        const t = clamp01((localX - 0.7) / 0.7);
        return {
          wx: node.x + lerp(0.82, 0.18, t) * node.w,
          wy: node.y + lerp(0.18, 0.82, t) * node.h,
          opacity: 1,
          angle: 5,
        };
      }
    }

    for (const cap of node.captions) {
      if (sec >= cap.startSec && sec <= cap.startSec + cap.durSec + 0.35) {
        const t = clamp01((sec - cap.startSec) / cap.durSec);
        const capY = node.y + node.h + 58 + (cap.yOffset ?? 0);
        const span = cap.isHadith ? 880 : Math.min(820, node.w * 0.82);
        const cx = node.x + node.w / 2;
        return {
          wx: lerp(cx + span / 2, cx - span / 2, t),
          wy: capY + Math.sin(frame * 1.1) * 6,
          opacity: 1,
          angle: Math.sin(frame * 0.45) * 3,
        };
      }
    }

    return { wx: node.x + node.w * 0.2, wy: node.y + node.h + 180, opacity: 0, angle: 0 };
  }, [sec, activeIdx, frame]);

  const worldTransform = `translate(${width / 2}px, ${height / 2}px) scale(${camera.scale}) translate(${-camera.cx}px, ${-camera.cy}px)`;
  const handScreenX = (hand.wx - camera.cx) * camera.scale + width / 2;
  const handScreenY = (hand.wy - camera.cy) * camera.scale + height / 2;
  const handScale = Math.max(0.55, Math.min(1.0, camera.scale));
  const closingTitleProg = clamp01((sec - 292.8) / 5.8);

  return (
    <AbsoluteFill
      style={{
        backgroundColor: "#FAF8F4",
        overflow: "hidden",
        fontFamily: cairoFont,
      }}
    >
      <Audio src={staticFile("voiceover.mp3")} />

      <svg
        style={{
          position: "absolute",
          inset: 0,
          width: "100%",
          height: "100%",
          opacity: 0.055,
          pointerEvents: "none",
        }}
      >
        <filter id="paperGrainV2">
          <feTurbulence type="fractalNoise" baseFrequency="0.72" numOctaves="3" stitchTiles="stitch" />
        </filter>
        <rect width="100%" height="100%" filter="url(#paperGrainV2)" />
      </svg>

      <div
        style={{
          position: "absolute",
          left: 0,
          top: 0,
          width: WORLD_W,
          height: WORLD_H,
          transformOrigin: "0 0",
          transform: worldTransform,
        }}
      >
        <svg
          width={WORLD_W}
          height={WORLD_H}
          style={{ position: "absolute", left: 0, top: 0, pointerEvents: "none" }}
        >
          <defs>
            <marker id="oliveTip" markerWidth="14" markerHeight="14" refX="10" refY="7" orient="auto">
              <path d="M 1 1 L 12 7 L 1 13 z" fill="#2D6A4F" />
            </marker>
          </defs>
          {V2_NODES.map((node, i) => {
            if (i === 0 || !node.connectFromPrev) return null;
            const prev = V2_NODES[i - 1];
            const arr = getArrowCurve(prev, node);
            const prog = clamp01((sec - node.camStartSec) / Math.max(0.5, node.drawStartSec - node.camStartSec));
            if (prog <= 0) return null;
            return (
              <path
                key={`arr-${node.id}`}
                d={arr.d}
                fill="none"
                stroke="#2D6A4F"
                strokeWidth={10}
                strokeLinecap="round"
                strokeDasharray="2400"
                strokeDashoffset={2400 * (1 - prog)}
                markerEnd={prog > 0.85 ? "url(#oliveTip)" : undefined}
              />
            );
          })}
        </svg>

        {V2_NODES.map((node) => {
          if (sec < node.drawStartSec - 0.1) return null;

          const inkProg = clamp01((sec - node.drawStartSec) / node.drawDurSec);
          const colorProg = clamp01((sec - (node.drawStartSec + node.drawDurSec - 0.25)) / 0.85);
          const asset = STROKES_DB[node.assetId];
          const strokes = asset?.strokes || [];
          let totalLen = 0;
          for (const s of strokes) totalLen += s.l;
          const curLen = inkProg * totalLen;

          let acc = 0;
          const maskId = `mask-${node.id}`;
          const x1Prog = node.redCrossStartSec ? clamp01((sec - node.redCrossStartSec) / 0.7) : 0;
          const x2Prog = node.redCrossStartSec ? clamp01((sec - (node.redCrossStartSec + 0.7)) / 0.7) : 0;

          return (
            <div
              key={node.id}
              style={{
                position: "absolute",
                left: node.x,
                top: node.y,
                width: node.w,
                height: node.h,
              }}
            >
              <svg
                width={node.w}
                height={node.h}
                viewBox="0 0 1000 1000"
                preserveAspectRatio="none"
                style={{
                  position: "absolute",
                  inset: 0,
                  opacity: colorProg > 0.9 ? 1 - (colorProg - 0.9) * 8 : 1,
                }}
              >
                <defs>
                  <mask id={maskId}>
                    <rect x="0" y="0" width="1000" height="1000" fill="black" />
                    {strokes.map((s, si) => {
                      const startL = acc;
                      acc += s.l;
                      if (curLen <= startL) return null;
                      const drawn = Math.min(s.l, curLen - startL);
                      const dashOffset = Math.max(0, s.l - drawn);
                      return (
                        <path
                          key={si}
                          d={strokeToPath(s.p)}
                          fill="none"
                          stroke="white"
                          strokeWidth={46}
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeDasharray={s.l + 4}
                          strokeDashoffset={dashOffset}
                        />
                      );
                    })}
                  </mask>
                </defs>
                <image
                  href={staticFile(`scenes/${node.assetId}_ink.png`)}
                  x="0"
                  y="0"
                  width="1000"
                  height="1000"
                  preserveAspectRatio="none"
                  mask={`url(#${maskId})`}
                />
              </svg>

              {colorProg > 0 && (
                <Img
                  src={staticFile(`scenes/${node.assetId}_color.jpg`)}
                  style={{
                    position: "absolute",
                    inset: 0,
                    width: "100%",
                    height: "100%",
                    objectFit: "fill",
                    opacity: colorProg,
                  }}
                />
              )}

              {x1Prog > 0 && (
                <svg
                  width={node.w}
                  height={node.h}
                  viewBox="0 0 100 100"
                  style={{ position: "absolute", inset: 0, pointerEvents: "none" }}
                >
                  <line
                    x1="16" y1="16" x2="84" y2="84"
                    stroke="#C62828"
                    strokeWidth="9"
                    strokeLinecap="round"
                    strokeDasharray="110"
                    strokeDashoffset={110 * (1 - x1Prog)}
                  />
                  {x2Prog > 0 && (
                    <line
                      x1="84" y1="16" x2="16" y2="84"
                      stroke="#C62828"
                      strokeWidth="9"
                      strokeLinecap="round"
                      strokeDasharray="110"
                      strokeDashoffset={110 * (1 - x2Prog)}
                    />
                  )}
                </svg>
              )}

              {node.captions.map((cap, ci) => {
                const cProg = clamp01((sec - cap.startSec) / cap.durSec);
                if (cProg <= 0) return null;
                return (
                  <div
                    key={`${node.id}-c-${ci}`}
                    style={{
                      position: "absolute",
                      left: "50%",
                      top: node.h + 18 + (cap.yOffset ?? 0),
                      transform: "translateX(-50%)",
                      whiteSpace: "nowrap",
                      direction: "rtl",
                      padding: cap.isHadith ? "12px 32px" : "6px 18px",
                      borderRadius: cap.isHadith ? 18 : 10,
                      backgroundColor: cap.isHadith ? "#FDF6E3" : "transparent",
                      border: cap.isHadith ? "3px solid #B87D14" : "none",
                      fontFamily: cap.isHadith ? amiriFont : cairoFont,
                      fontSize: cap.isHadith ? 44 : 42,
                      fontWeight: 800,
                      color: cap.color,
                      clipPath: `inset(0% 0% 0% ${(1 - cProg) * 100}%)`,
                    }}
                  >
                    {cap.text}
                  </div>
                );
              })}
            </div>
          );
        })}

        {closingTitleProg > 0 && (
          <div
            style={{
              position: "absolute",
              left: 0,
              bottom: 52,
              width: WORLD_W,
              display: "flex",
              justifyContent: "center",
              direction: "rtl",
            }}
          >
            <div
              style={{
                backgroundColor: "#1E2926",
                color: "#FAF8F4",
                padding: "26px 88px",
                borderRadius: 26,
                border: "6px solid #B87D14",
                fontSize: 88,
                fontWeight: 800,
                clipPath: `inset(0% 0% 0% ${(1 - closingTitleProg) * 100}%)`,
              }}
            >
              قرية المصري.. إيد واحدة، وقلب واحد، وبيت واحد
            </div>
          </div>
        )}
      </div>

      {hand.opacity > 0.01 && (
        <Img
          src={staticFile("hand-anime.png")}
          style={{
            position: "absolute",
            left: handScreenX - HAND_NIB_X * (HAND_SIZE / 512) * handScale,
            top: handScreenY - HAND_NIB_Y * (HAND_SIZE / 512) * handScale,
            width: HAND_SIZE * handScale,
            height: HAND_SIZE * handScale,
            opacity: hand.opacity,
            transformOrigin: `${HAND_NIB_X * (HAND_SIZE / 512) * handScale}px ${HAND_NIB_Y * (HAND_SIZE / 512) * handScale}px`,
            transform: `rotate(${hand.angle}deg)`,
            pointerEvents: "none",
            filter: "drop-shadow(10px 16px 14px rgba(0,0,0,0.22))",
          }}
        />
      )}
    </AbsoluteFill>
  );
};
