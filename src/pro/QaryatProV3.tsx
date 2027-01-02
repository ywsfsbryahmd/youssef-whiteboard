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
import {
  V4_NODES,
  BOARD_W,
  BOARD_H,
  HUB_CX,
  HUB_CY,
  HUB_RX,
  HUB_RY,
  CENTER_GREETING,
  CENTER_CLOSING,
  V4Node,
  TimedLine,
} from "./v3Data";
import {
  HAND_ASSET,
  HAND_W,
  HAND_H,
  HAND_NIB_RX,
  HAND_NIB_RY,
} from "./handConfig";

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

const ZOOM_OUT_START = 287.2;

function lerp(a: number, b: number, t: number) {
  return a + (b - a) * t;
}
function clamp01(t: number) {
  return Math.max(0, Math.min(1, t));
}

// Split Arabic string into grapheme clusters (base character + any following tashkeel marks)
function splitArabicClusters(text: string): string[] {
  const clusters: string[] = [];
  for (const ch of text) {
    const code = ch.charCodeAt(0);
    const isMark = (code >= 0x064b && code <= 0x065f) || code === 0x0670;
    if (isMark && clusters.length > 0) {
      clusters[clusters.length - 1] += ch;
    } else {
      clusters.push(ch);
    }
  }
  return clusters;
}

const TALL_LETTERS = new Set(["ا", "أ", "إ", "آ", "ل", "ك", "ط", "ظ"]);
const LOW_DOTS = new Set(["ب", "ي", "ج"]);
const TOP_DOTS = new Set(["ت", "ث", "خ", "ذ", "ز", "ش", "ض", "ظ", "غ", "ف", "ق", "ن", "ة"]);

let _measureCtx: CanvasRenderingContext2D | null = null;
const _layoutCache = new Map<string, { totalW: number; cumX: number[]; clusters: string[] }>();

function getArabicLineMetrics(text: string, fontSize: number, fontFamily: string, fontWeight: number) {
  const fontReady = typeof document !== "undefined" && document.fonts && document.fonts.status === "loaded" ? "1" : "0";
  const key = `${fontReady}|${fontWeight}|${fontSize}|${fontFamily}|${text}`;
  const cached = _layoutCache.get(key);
  if (cached) return cached;

  const clusters = splitArabicClusters(text);
  const cumX: number[] = [0];
  let totalW = text.length * fontSize * 0.48;

  if (typeof document !== "undefined") {
    if (!_measureCtx) {
      const c = document.createElement("canvas");
      _measureCtx = c.getContext("2d");
    }
    if (_measureCtx) {
      _measureCtx.font = `${fontWeight} ${fontSize}px ${fontFamily}`;
      const full = _measureCtx.measureText(text).width;
      if (full > 10) {
        totalW = full;
        let prefix = "";
        for (let i = 0; i < clusters.length; i++) {
          prefix += clusters[i];
          const pw = _measureCtx.measureText(prefix).width;
          cumX.push(Math.min(totalW, Math.max(cumX[i], pw)));
        }
      }
    }
  }
  if (cumX.length <= 1) {
    for (let i = 1; i <= clusters.length; i++) {
      cumX.push((i / Math.max(1, clusters.length)) * totalW);
    }
  }
  const res = { totalW, cumX, clusters };
  if (fontReady === "1") _layoutCache.set(key, res);
  return res;
}

// Compute exact pixel reveal & exact pen nib (x, y, angle) tracing letter-by-letter + tashkeel!
function sampleArabicPen(
  ln: TimedLine,
  sec: number,
  centerX: number,
  topY: number
): { revealFrac: number; wx: number; wy: number; angle: number; active: boolean } {
  const dur = Math.max(0.2, ln.endSec - ln.startSec);
  const p = clamp01((sec - ln.startSec) / dur);
  if (p <= 0) return { revealFrac: 0, wx: centerX, wy: topY, angle: 0, active: false };

  const fSize = ln.fontSize ?? (ln.isHadith ? 29 : 27);
  const fWeight = ln.weight ?? 800;
  const fFamily = ln.isHadith ? amiriFont : cairoFont;
  const { totalW, cumX, clusters } = getArabicLineMetrics(ln.text, fSize, fFamily, fWeight);
  const n = Math.max(1, clusters.length);

  const fIdx = p * n;
  const idx = Math.min(n - 1, Math.floor(fIdx));
  const localT = clamp01(fIdx - idx);
  const cluster = clusters[idx] || " ";
  const baseChar = cluster[0] || " ";
  const hasMark = cluster.length > 1;
  const isSpace = baseChar === " ";

  const x0 = cumX[idx];
  const x1 = cumX[idx + 1] ?? totalW;

  let curPx: number;
  let dy = 0;
  let angle = -2;
  const baselineY = topY + fSize * 0.82;

  if (isSpace) {
    curPx = lerp(x0, x1, localT);
    dy = -Math.sin(localT * Math.PI) * 11;
    angle = -4;
  } else if ((hasMark || TOP_DOTS.has(baseChar) || LOW_DOTS.has(baseChar)) && localT > 0.68) {
    const markT = (localT - 0.68) / 0.32;
    curPx = lerp(x0, x1, 0.55);
    const isKasra = cluster.includes("\u0650") || cluster.includes("\u064D");
    const goDown = isKasra || (!hasMark && LOW_DOTS.has(baseChar));
    dy = (goDown ? 1 : -1) * Math.sin(markT * Math.PI) * (fSize * 0.42);
    angle = goDown ? 2 : -5;
  } else {
    const strokeT = (hasMark || TOP_DOTS.has(baseChar) || LOW_DOTS.has(baseChar))
      ? clamp01(localT / 0.68)
      : localT;
    curPx = lerp(x0, x1, strokeT);
    if (TALL_LETTERS.has(baseChar)) {
      dy = -Math.sin(strokeT * Math.PI) * (fSize * 0.36);
    } else {
      dy = Math.sin(strokeT * Math.PI * 2) * (fSize * 0.14);
    }
    angle = -2 + Math.sin(strokeT * Math.PI) * 3;
  }

  const revealFrac = totalW > 0 ? clamp01(curPx / totalW) : p;
  const wx = centerX + totalW / 2 - curPx;
  const wy = baselineY + dy;
  const active = sec >= ln.startSec && sec <= ln.endSec + 0.12;
  return { revealFrac, wx, wy, angle, active };
}

function getFittedArtRect(boxW: number, boxH: number, assetW: number, assetH: number) {
  const aw = assetW || 1280;
  const ah = assetH || 720;
  const scale = Math.min(boxW / aw, boxH / ah);
  const w = aw * scale;
  const h = ah * scale;
  return { x: (boxW - w) / 2, y: (boxH - h) / 2, w, h };
}

function getNodeLayout(node: V4Node) {
  const isWideBottom = node.id === "n11" || node.id === "n12";
  const padX = 22;
  const artBox = isWideBottom
    ? { x: node.w - 300, y: 26, w: 276, h: node.artH }
    : { x: padX, y: 28, w: node.w - padX * 2, h: node.artH };
  const textCenterX = isWideBottom ? (node.w - 310) / 2 : node.w / 2;
  const textTopY = isWideBottom ? 52 : 30 + node.artH + 10;
  return { isWideBottom, artBox, textCenterX, textTopY };
}

function strokeToPath(pts: [number, number][]): string {
  if (!pts || pts.length === 0) return "";
  let d = `M ${pts[0][0]} ${pts[0][1]}`;
  for (let i = 1; i < pts.length; i++) d += ` L ${pts[i][0]} ${pts[i][1]}`;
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
          return [lerp(pts[i][0], pts[i + 1][0], sf), lerp(pts[i][1], pts[i + 1][1], sf)];
        }
        segTarget -= segLens[i];
      }
      return pts[pts.length - 1];
    }
    target -= s.l;
  }
  return [500, 500];
}

function getNodeCam(n: V4Node) {
  return {
    cx: n.x + n.w / 2,
    cy: n.y + n.h / 2 + (n.camOffsetY ?? 10),
    scale: n.camZoom,
  };
}

function getEdgePoint(rect: { x: number; y: number; w: number; h: number }, tx: number, ty: number, pad = 12) {
  const cx = rect.x + rect.w / 2;
  const cy = rect.y + rect.h / 2;
  const dx = tx - cx;
  const dy = ty - cy;
  if (Math.abs(dx) < 1 && Math.abs(dy) < 1) return { x: cx, y: cy };
  const hw = rect.w / 2 + pad;
  const hh = rect.h / 2 + pad;
  const s = Math.min(
    Math.abs(dx) > 0.001 ? hw / Math.abs(dx) : 9999,
    Math.abs(dy) > 0.001 ? hh / Math.abs(dy) : 9999
  );
  return { x: cx + dx * s, y: cy + dy * s };
}

function getArrowCurve(fromRect: { x: number; y: number; w: number; h: number }, toNode: V4Node) {
  const acx = fromRect.x + fromRect.w / 2;
  const acy = fromRect.y + fromRect.h / 2;
  const bcx = toNode.x + toNode.w / 2;
  const bcy = toNode.y + toNode.h / 2;
  const p1 = getEdgePoint(fromRect, bcx, bcy, 12);
  const p2 = getEdgePoint(toNode, acx, acy, 14);
  const dx = p2.x - p1.x;
  const dy = p2.y - p1.y;
  const dist = Math.hypot(dx, dy) || 1;
  const bend = Math.min(48, dist * 0.16);
  const mx = (p1.x + p2.x) / 2 - (dy / dist) * bend;
  const my = (p1.y + p2.y) / 2 + (dx / dist) * bend;
  return { x1: p1.x, y1: p1.y, mx, my, x2: p2.x, y2: p2.y, d: `M ${p1.x} ${p1.y} Q ${mx} ${my} ${p2.x} ${p2.y}` };
}

function sampleQuad(x1: number, y1: number, mx: number, my: number, x2: number, y2: number, t: number) {
  const u = 1 - t;
  return {
    x: u * u * x1 + 2 * u * t * mx + t * t * x2,
    y: u * u * y1 + 2 * u * t * my + t * t * y2,
  };
}

const HUB_RECT = {
  x: HUB_CX - HUB_RX,
  y: HUB_CY - HUB_RY,
  w: HUB_RX * 2,
  h: HUB_RY * 2,
};

const GREETING_Y = HUB_CY + HUB_RY + 26;
const CLOSING_Y = GREETING_Y + 62;

export const QaryatProV3: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps, width, height } = useVideoConfig();
  const sec = frame / fps;

  let activeIdx = -1;
  for (let i = 0; i < V4_NODES.length; i++) {
    if (sec >= V4_NODES[i].camStartSec) activeIdx = i;
  }

  // 1. Camera: Opens in CENTER on "قرية المصري" + "السلام عليكم", then branches out card-by-card!
  const camera = useMemo(() => {
    const centerCam = { cx: HUB_CX, cy: HUB_CY + 55, scale: 1.48 };

    if (sec >= ZOOM_OUT_START) {
      const lastC = getNodeCam(V4_NODES[V4_NODES.length - 1]);
      const t = Easing.inOut(Easing.cubic)(clamp01((sec - ZOOM_OUT_START) / 4.8));
      return {
        cx: lerp(lastC.cx, BOARD_W / 2, t),
        cy: lerp(lastC.cy, BOARD_H / 2, t),
        scale: lerp(lastC.scale, 0.5, t),
      };
    }

    if (activeIdx < 0) {
      const t = Easing.out(Easing.cubic)(clamp01(sec / 0.7));
      return { cx: centerCam.cx, cy: centerCam.cy, scale: lerp(1.62, centerCam.scale, t) };
    }

    if (sec >= 197.0 && sec < 201.8) {
      const n08c = getNodeCam(V4_NODES[10]);
      const ease = Easing.inOut(Easing.cubic)(clamp01((sec - 197.0) / 1.4));
      return {
        cx: lerp(n08c.cx, 1470, ease),
        cy: lerp(n08c.cy, 1805, ease),
        scale: lerp(n08c.scale, 0.82, ease),
      };
    }

    const curr = V4_NODES[activeIdx];
    const currC = getNodeCam(curr);
    const prevC = activeIdx === 0 ? centerCam : getNodeCam(V4_NODES[activeIdx - 1]);
    const panDur = 0.85;
    const local = sec - curr.camStartSec;

    if (local < panDur) {
      const t = Easing.inOut(Easing.cubic)(clamp01(local / panDur));
      const dip = Math.sin(t * Math.PI) * 0.28;
      return {
        cx: lerp(prevC.cx, currC.cx, t),
        cy: lerp(prevC.cy, currC.cy, t),
        scale: Math.max(0.55, lerp(prevC.scale, currC.scale, t) - dip),
      };
    }

    return currC;
  }, [sec, activeIdx]);

  const greetPen = sampleArabicPen(CENTER_GREETING, sec, HUB_CX, GREETING_Y);
  const closePen = sampleArabicPen(CENTER_CLOSING, sec, HUB_CX, CLOSING_Y);

  // 2. 0px-Locked Pen Tracker (Auto-detected nib + Grapheme-cluster Arabic writing!)
  const hand = useMemo(() => {
    if (sec >= ZOOM_OUT_START) {
      if (closePen.active) {
        return { wx: closePen.wx, wy: closePen.wy, opacity: 1, angle: closePen.angle };
      }
      return { wx: BOARD_W / 2, wy: BOARD_H / 2, opacity: 0, angle: 0 };
    }

    if (greetPen.active) {
      return { wx: greetPen.wx, wy: greetPen.wy, opacity: 1, angle: greetPen.angle };
    }

    if (activeIdx < 0 || (sec >= 197.0 && sec < 201.8)) {
      return { wx: BOARD_W / 2, wy: BOARD_H / 2, opacity: 0, angle: 0 };
    }

    const node = V4_NODES[activeIdx];
    const layout = getNodeLayout(node);

    for (let li = 0; li < node.lines.length; li++) {
      const ln = node.lines[li];
      const fSize = ln.fontSize ?? (ln.isHadith ? 29 : 27);
      const rowH = ln.isHadith ? fSize * 1.48 : fSize * 1.42;
      const pen = sampleArabicPen(ln, sec, node.x + layout.textCenterX, node.y + layout.textTopY + li * rowH);
      if (pen.active) {
        return { wx: pen.wx, wy: pen.wy, opacity: 1, angle: pen.angle };
      }
    }

    if (node.arrowFrom && sec < node.drawStartSec) {
      const fromRect = node.arrowFrom === "hub" || activeIdx === 0 ? HUB_RECT : V4_NODES[activeIdx - 1];
      const arr = getArrowCurve(fromRect, node);
      const t = clamp01((sec - node.camStartSec) / Math.max(0.45, node.drawStartSec - node.camStartSec));
      const pt = sampleQuad(arr.x1, arr.y1, arr.mx, arr.my, arr.x2, arr.y2, t);
      return { wx: pt.x, wy: pt.y, opacity: 1, angle: -4 };
    }

    const inkEnd = node.drawStartSec + node.drawDurSec;
    if (sec >= node.drawStartSec && sec <= inkEnd) {
      const t = clamp01((sec - node.drawStartSec) / node.drawDurSec);
      const asset = STROKES_DB[node.assetId];
      const [nx, ny] = sampleStrokeTip(asset?.strokes || [], t);
      const fit = getFittedArtRect(layout.artBox.w, layout.artBox.h, asset?.w || 1280, asset?.h || 720);
      return {
        wx: node.x + layout.artBox.x + fit.x + (nx / 1000) * fit.w,
        wy: node.y + layout.artBox.y + fit.y + (ny / 1000) * fit.h,
        opacity: 1,
        angle: Math.sin(frame * 0.45) * 3.5,
      };
    }

    if (node.redCrossStartSec && sec >= node.redCrossStartSec && sec <= node.redCrossStartSec + 1.4) {
      const lx = sec - node.redCrossStartSec;
      const asset = STROKES_DB[node.assetId];
      const fit = getFittedArtRect(layout.artBox.w, layout.artBox.h, asset?.w || 1024, asset?.h || 1024);
      const bx = node.x + layout.artBox.x + fit.x;
      const by = node.y + layout.artBox.y + fit.y;
      if (lx < 0.7) {
        const t = clamp01(lx / 0.7);
        return { wx: bx + lerp(0.18, 0.82, t) * fit.w, wy: by + lerp(0.18, 0.82, t) * fit.h, opacity: 1, angle: -6 };
      } else {
        const t = clamp01((lx - 0.7) / 0.7);
        return { wx: bx + lerp(0.82, 0.18, t) * fit.w, wy: by + lerp(0.18, 0.82, t) * fit.h, opacity: 1, angle: 4 };
      }
    }

    return { wx: node.x + node.w / 2, wy: node.y + node.h + 120, opacity: 0, angle: 0 };
  }, [sec, activeIdx, frame, greetPen, closePen]);

  const worldTransform = `translate(${width / 2}px, ${height / 2}px) scale(${camera.scale}) translate(${-camera.cx}px, ${-camera.cy}px)`;
  const handScreenX = (hand.wx - camera.cx) * camera.scale + width / 2;
  const handScreenY = (hand.wy - camera.cy) * camera.scale + height / 2;
  const handScale = Math.max(0.76, Math.min(1.0, camera.scale * 0.60));
  const stripOpacity = clamp01((sec - 172.8) / 0.6);

  return (
    <AbsoluteFill
      style={{
        backgroundColor: "#EFE5CE",
        overflow: "hidden",
        fontFamily: cairoFont,
      }}
    >
      <Audio src={staticFile("voiceover.mp3")} />

      {/* Warm Off-White Speckled Parchment Paper Texture */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          background: "radial-gradient(circle at 50% 44%, #F4ECDA 0%, #EFE5CE 58%, #E6D9BE 100%)",
          pointerEvents: "none",
        }}
      />
      <svg
        style={{
          position: "absolute",
          inset: 0,
          width: "100%",
          height: "100%",
          opacity: 0.08,
          pointerEvents: "none",
        }}
      >
        <filter id="parchmentGrain">
          <feTurbulence type="fractalNoise" baseFrequency="0.72" numOctaves="3" stitchTiles="stitch" />
          <feColorMatrix type="saturate" values="0.2" />
        </filter>
        <rect width="100%" height="100%" filter="url(#parchmentGrain)" />
      </svg>

      {/* COMPACT 4:5 RADIAL INFOGRAPHIC BOARD (2160 x 2700) */}
      <div
        style={{
          position: "absolute",
          left: 0,
          top: 0,
          width: BOARD_W,
          height: BOARD_H,
          transformOrigin: "0 0",
          transform: worldTransform,
        }}
      >
        {/* Dark Forest-Green Double Outer Frame */}
        <div
          style={{
            position: "absolute",
            inset: 22,
            border: "6px solid #14532D",
            borderRadius: 24,
            pointerEvents: "none",
          }}
        />
        <div
          style={{
            position: "absolute",
            inset: 34,
            border: "2px dashed rgba(20, 83, 45, 0.45)",
            borderRadius: 18,
            pointerEvents: "none",
          }}
        />

        {/* TOP CURVED DARK-GREEN RIBBON BANNER + GOLDEN RAYS */}
        <svg
          width={BOARD_W}
          height={225}
          viewBox="0 0 2160 225"
          style={{ position: "absolute", left: 0, top: 24, pointerEvents: "none" }}
        >
          <g stroke="#F59E0B" strokeWidth="9" strokeLinecap="round">
            <line x1="360" y1="88" x2="295" y2="62" />
            <line x1="352" y1="115" x2="280" y2="115" />
            <line x1="360" y1="142" x2="295" y2="168" />
            <line x1="1800" y1="88" x2="1865" y2="62" />
            <line x1="1808" y1="115" x2="1880" y2="115" />
            <line x1="1800" y1="142" x2="1865" y2="168" />
          </g>
          <path d="M 415 88 L 360 108 L 395 148 L 455 138 Z" fill="#0F3F22" stroke="#111827" strokeWidth="4" />
          <path d="M 1745 88 L 1800 108 L 1765 148 L 1705 138 Z" fill="#0F3F22" stroke="#111827" strokeWidth="4" />
          <path
            d="M 410 68 Q 1080 28 1750 68 L 1732 162 Q 1080 122 428 162 Z"
            fill="#14532D"
            stroke="#111827"
            strokeWidth="5"
          />
          <text
            x="1080"
            y="112"
            textAnchor="middle"
            fill="#FBF6EC"
            fontSize="52"
            fontWeight="800"
            fontFamily={cairoFont}
          >
            قرية المصري.. إيد واحدة، وقلب واحد، وبيت واحد
          </text>
        </svg>

        {/* CENTRAL RADIAL HUB: SAME OFF-WHITE BOARD COLOR + DOUBLE DARK-GREEN OVAL */}
        <div
          style={{
            position: "absolute",
            left: HUB_CX - HUB_RX,
            top: HUB_CY - HUB_RY,
            width: HUB_RX * 2,
            height: HUB_RY * 2,
            borderRadius: "50%",
            backgroundColor: "transparent",
            border: "7px solid #14532D",
            boxShadow: "0 0 0 9px transparent, 0 0 0 12px rgba(20,83,45,0.45)",
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center",
            direction: "rtl",
            zIndex: 4,
          }}
        >
          <svg width="78" height="78" viewBox="0 0 80 80" style={{ position: "absolute", top: -54 }}>
            <g stroke="#F59E0B" strokeWidth="4.5" strokeLinecap="round">
              <line x1="40" y1="4" x2="40" y2="14" />
              <line x1="16" y1="14" x2="23" y2="21" />
              <line x1="64" y1="14" x2="57" y2="21" />
              <line x1="8" y1="36" x2="17" y2="36" />
              <line x1="72" y1="36" x2="63" y2="36" />
            </g>
            <path
              d="M 40 18 C 27 18 20 27 20 38 C 20 46 26 51 29 57 L 51 57 C 54 51 60 46 60 38 C 60 27 53 18 40 18 Z"
              fill="#FDE047"
              stroke="#111827"
              strokeWidth="3.5"
            />
            <rect x="30" y="57" width="20" height="10" rx="3" fill="#9CA3AF" stroke="#111827" strokeWidth="3" />
          </svg>
          <div style={{ fontSize: 52, fontWeight: 800, color: "#14532D", lineHeight: 1.15 }}>
            قرية المصري
          </div>
          <div style={{ fontSize: 28, fontWeight: 800, color: "#9A6708", marginTop: 4 }}>
            التكافل والتعاون
          </div>
          <svg width="220" height="12" viewBox="0 0 220 12" style={{ marginTop: 4 }}>
            <path d="M 10 7 Q 110 1 210 7" fill="none" stroke="#F59E0B" strokeWidth="6" strokeLinecap="round" />
          </svg>
        </div>

        {/* CENTER OPENING GREETING RIGHT UNDER "قرية المصري" */}
        {greetPen.revealFrac > 0 && (
          <div
            style={{
              position: "absolute",
              left: HUB_CX,
              top: GREETING_Y,
              transform: "translateX(-50%)",
              direction: "rtl",
              textAlign: "center",
              whiteSpace: "nowrap",
              zIndex: 5,
            }}
          >
            <span
              style={{
                display: "inline-block",
                fontFamily: cairoFont,
                fontSize: CENTER_GREETING.fontSize,
                fontWeight: CENTER_GREETING.weight,
                color: CENTER_GREETING.color,
                lineHeight: 1.35,
                whiteSpace: "nowrap",
                clipPath: `inset(0% 0% 0% ${(1 - greetPen.revealFrac) * 100}%)`,
              }}
            >
              {CENTER_GREETING.text}
            </span>
            {greetPen.revealFrac > 0.88 && (
              <div style={{ display: "flex", justifyContent: "center", marginTop: -4 }}>
                <svg width="320" height="8" viewBox="0 0 320 8">
                  <path d="M 312 4 Q 160 1 8 4" fill="none" stroke="#F59E0B" strokeWidth="4" strokeLinecap="round" />
                </svg>
              </div>
            )}
          </div>
        )}

        {/* CENTER CLOSING DU'A (WRITTEN BY HAND AFTER FULL-BOARD ZOOM-OUT — ZERO CLIPPING!) */}
        {closePen.revealFrac > 0 && (
          <div
            style={{
              position: "absolute",
              left: HUB_CX,
              top: CLOSING_Y,
              transform: "translateX(-50%)",
              direction: "rtl",
              textAlign: "center",
              whiteSpace: "nowrap",
              zIndex: 5,
            }}
          >
            <span
              style={{
                display: "inline-block",
                fontFamily: cairoFont,
                fontSize: CENTER_CLOSING.fontSize,
                fontWeight: CENTER_CLOSING.weight,
                color: CENTER_CLOSING.color,
                lineHeight: 1.35,
                whiteSpace: "nowrap",
                clipPath: `inset(0% 0% 0% ${(1 - closePen.revealFrac) * 100}%)`,
              }}
            >
              {CENTER_CLOSING.text}
            </span>
          </div>
        )}

        {/* GROUPED STRIP CONTAINER FOR THE 3 MINI-CARDS (CLEAN 35px CLEARANCE — ZERO OVERLAP!) */}
        {stripOpacity > 0 && (
          <div
            style={{
              position: "absolute",
              left: 848,
              top: 1585,
              width: 1244,
              height: 412,
              borderRadius: 24,
              border: "4px dashed #14532D",
              backgroundColor: "transparent",
              opacity: stripOpacity,
              pointerEvents: "none",
            }}
          >
            <div
              style={{
                position: "absolute",
                top: -24,
                left: "50%",
                transform: "translateX(-50%)",
                backgroundColor: "#14532D",
                color: "#FBF6EC",
                padding: "4px 36px",
                borderRadius: 999,
                fontSize: 26,
                fontWeight: 800,
                whiteSpace: "nowrap",
              }}
            >
              مظاهر الخير والتكافل
            </div>
          </div>
        )}

        {/* EXTERIOR CURVED DARK-GREEN ARROWS */}
        <svg
          width={BOARD_W}
          height={BOARD_H}
          style={{ position: "absolute", left: 0, top: 0, pointerEvents: "none", zIndex: 2 }}
        >
          <defs>
            <marker id="greenArrowV4" markerWidth="13" markerHeight="13" refX="10" refY="6.5" orient="auto">
              <path d="M 1 1 L 11 6.5 L 1 12 z" fill="#14532D" />
            </marker>
          </defs>
          {V4_NODES.map((node, i) => {
            if (!node.arrowFrom) return null;
            const fromRect = node.arrowFrom === "hub" || i === 0 ? HUB_RECT : V4_NODES[i - 1];
            const arr = getArrowCurve(fromRect, node);
            const prog = clamp01((sec - node.camStartSec) / Math.max(0.45, node.drawStartSec - node.camStartSec));
            if (prog <= 0) return null;
            return (
              <path
                key={`arr-${node.id}`}
                d={arr.d}
                fill="none"
                stroke="#14532D"
                strokeWidth={6}
                strokeLinecap="round"
                strokeDasharray="1600"
                strokeDashoffset={1600 * (1 - prog)}
                markerEnd={prog > 0.85 ? "url(#greenArrowV4)" : undefined}
              />
            );
          })}
        </svg>

        {/* ALL 16 TRANSPARENT OFF-WHITE HAND-DRAWN CARDS & HADITH SCROLLS */}
        {V4_NODES.map((node) => {
          const firstEventSec = Math.min(
            node.drawStartSec,
            node.lines.length > 0 ? node.lines[0].startSec : node.drawStartSec
          );
          if (sec < firstEventSec - 0.35) return null;

          const cardIn = clamp01((sec - (firstEventSec - 0.35)) / 0.45);
          const inkProg = clamp01((sec - node.drawStartSec) / node.drawDurSec);
          const colorProg = clamp01((sec - (node.drawStartSec + node.drawDurSec - 0.25)) / 0.75);
          const asset = STROKES_DB[node.assetId];
          const strokes = asset?.strokes || [];
          const layout = getNodeLayout(node);
          const fit = getFittedArtRect(layout.artBox.w, layout.artBox.h, asset?.w || 1280, asset?.h || 720);

          let totalLen = 0;
          for (const s of strokes) totalLen += s.l;
          const curLen = inkProg * totalLen;
          let acc = 0;
          const maskId = `m4-${node.id}`;
          const x1Prog = node.redCrossStartSec ? clamp01((sec - node.redCrossStartSec) / 0.7) : 0;
          const x2Prog = node.redCrossStartSec ? clamp01((sec - (node.redCrossStartSec + 0.7)) / 0.7) : 0;

          const isScroll = node.variant === "scroll";
          const isMini = node.variant === "mini";

          return (
            <div
              key={node.id}
              style={{
                position: "absolute",
                left: node.x,
                top: node.y,
                width: node.w,
                height: node.h,
                backgroundColor: isScroll ? "rgba(232, 212, 162, 0.48)" : "transparent",
                border: isScroll
                  ? "4.5px solid #9A6708"
                  : isMini
                  ? "3.5px solid #14532D"
                  : "4px solid #1E2926",
                borderRadius: isScroll ? 14 : 20,
                opacity: cardIn,
                zIndex: 3,
              }}
            >
              {isScroll && (
                <>
                  <div
                    style={{
                      position: "absolute",
                      left: -12,
                      right: -12,
                      top: -10,
                      height: 18,
                      borderRadius: 9,
                      backgroundColor: "#D9B978",
                      border: "3px solid #784F06",
                    }}
                  />
                  <div
                    style={{
                      position: "absolute",
                      left: -12,
                      right: -12,
                      bottom: -10,
                      height: 18,
                      borderRadius: 9,
                      backgroundColor: "#D9B978",
                      border: "3px solid #784F06",
                    }}
                  />
                </>
              )}

              {/* Dark-Green Pill Header */}
              <div
                style={{
                  position: "absolute",
                  top: -22,
                  left: "50%",
                  transform: "translateX(-50%)",
                  backgroundColor: isScroll ? "#9A6708" : "#14532D",
                  color: "#FBF6EC",
                  padding: "4px 28px",
                  borderRadius: 999,
                  fontSize: isMini ? 22 : 25,
                  fontWeight: 800,
                  whiteSpace: "nowrap",
                  direction: "rtl",
                  zIndex: 5,
                }}
              >
                {node.pill}
              </div>

              {/* ARTWORK WRAPPER (SEAMLESS MULTIPLY BLEND ON OFF-WHITE BOARD!) */}
              <div
                style={{
                  position: "absolute",
                  left: layout.artBox.x + fit.x,
                  top: layout.artBox.y + fit.y,
                  width: fit.w,
                  height: fit.h,
                }}
              >
                {inkProg > 0 && (
                  <svg
                    width={fit.w}
                    height={fit.h}
                    viewBox="0 0 1000 1000"
                    preserveAspectRatio="none"
                    style={{
                      position: "absolute",
                      inset: 0,
                      mixBlendMode: "multiply",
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
                              strokeDashoffset={Math.max(0, s.l - drawn)}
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
                )}

                {colorProg > 0 && (
                  <Img
                    src={staticFile(`scenes/${node.assetId}_color.jpg`)}
                    style={{
                      position: "absolute",
                      inset: 0,
                      width: "100%",
                      height: "100%",
                      objectFit: "fill",
                      mixBlendMode: "multiply",
                      filter: "contrast(1.07) brightness(1.06)",
                      opacity: colorProg,
                    }}
                  />
                )}

                {x1Prog > 0 && (
                  <svg
                    width={fit.w}
                    height={fit.h}
                    viewBox="0 0 100 100"
                    style={{ position: "absolute", inset: 0, pointerEvents: "none" }}
                  >
                    <line
                      x1="18" y1="18" x2="82" y2="82"
                      stroke="#DC2626"
                      strokeWidth="10"
                      strokeLinecap="round"
                      strokeDasharray="110"
                      strokeDashoffset={110 * (1 - x1Prog)}
                    />
                    {x2Prog > 0 && (
                      <line
                        x1="82" y1="18" x2="18" y2="82"
                        stroke="#DC2626"
                        strokeWidth="10"
                        strokeLinecap="round"
                        strokeDasharray="110"
                        strokeDashoffset={110 * (1 - x2Prog)}
                      />
                    )}
                  </svg>
                )}
              </div>

              {/* VOICE-SYNCED GRAPHEME-BY-GRAPHEME ARABIC HANDWRITING */}
              {node.lines.map((ln, li) => {
                const fSize = ln.fontSize ?? (ln.isHadith ? 29 : 27);
                const fWeight = ln.weight ?? 800;
                const fFamily = ln.isHadith ? amiriFont : cairoFont;
                const rowH = ln.isHadith ? fSize * 1.48 : fSize * 1.42;
                const topY = layout.textTopY + li * rowH;
                const pen = sampleArabicPen(ln, sec, node.x + layout.textCenterX, node.y + topY);
                if (pen.revealFrac <= 0) return null;

                return (
                  <div
                    key={`${node.id}-ln-${li}`}
                    style={{
                      position: "absolute",
                      left: layout.textCenterX,
                      top: topY,
                      transform: "translateX(-50%)",
                      direction: "rtl",
                      textAlign: "center",
                      whiteSpace: "nowrap",
                    }}
                  >
                    <span
                      style={{
                        display: "inline-block",
                        fontFamily: fFamily,
                        fontSize: fSize,
                        fontWeight: fWeight,
                        color: ln.color,
                        lineHeight: 1.35,
                        whiteSpace: "nowrap",
                        clipPath: `inset(0% 0% 0% ${(1 - pen.revealFrac) * 100}%)`,
                      }}
                    >
                      {ln.text}
                    </span>
                    {ln.underline && pen.revealFrac > 0.88 && (
                      <div style={{ display: "flex", justifyContent: "center", marginTop: -4 }}>
                        <svg width="210" height="7" viewBox="0 0 210 7">
                          <path
                            d="M 205 4 Q 105 1 5 4"
                            fill="none"
                            stroke="#F59E0B"
                            strokeWidth="3.5"
                            strokeLinecap="round"
                          />
                        </svg>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          );
        })}
      </div>

      {/* AUTO-CALIBRATED 0px-NIB FULL-FOREARM 2D ANIME DRAWING HAND */}
      {hand.opacity > 0.01 && (
        <Img
          src={staticFile(HAND_ASSET)}
          style={{
            position: "absolute",
            left: handScreenX - HAND_NIB_RX * HAND_W * handScale,
            top: handScreenY - HAND_NIB_RY * HAND_H * handScale,
            width: HAND_W * handScale,
            height: HAND_H * handScale,
            opacity: hand.opacity,
            transformOrigin: `${HAND_NIB_RX * HAND_W * handScale}px ${HAND_NIB_RY * HAND_H * handScale}px`,
            transform: `rotate(${hand.angle}deg)`,
            pointerEvents: "none",
            zIndex: 20,
          }}
        />
      )}
    </AbsoluteFill>
  );
};
