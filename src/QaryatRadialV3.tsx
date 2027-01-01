import React, { useMemo } from "react";
import {
  AbsoluteFill,
  Audio,
  Img,
  interpolate,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
  Easing,
} from "remotion";
import { loadFont as loadCairo } from "@remotion/google-fonts/Cairo";
import { loadFont as loadAmiri } from "@remotion/google-fonts/Amiri";
import strokesDataRaw from "../public/scenes/strokes_v2.json";
import handConfig from "./handConfig.json";

const { fontFamily: cairoFont } = loadCairo();
const { fontFamily: amiriFont } = loadAmiri();

type Stroke = { p: [number, number][]; l: number };
type SceneStrokes = { w: number; h: number; strokes: Stroke[] };
const STROKES_MAP = strokesDataRaw as unknown as Record<string, SceneStrokes>;

const BOARD_W = 2160;
const BOARD_H = 2700;
const FPS = 30;

type CardType = "card" | "scroll" | "mini";
interface SceneNode {
  id: string;
  key: string;
  type: CardType;
  badge: string;
  caption: string;
  subcaption?: string;
  x: number;
  y: number;
  w: number;
  h: number;
  startSec: number;
  endSec: number;
  hasRedX?: boolean;
}

const SCENES: SceneNode[] = [
  {
    id: "s01",
    key: "scene01",
    type: "card",
    badge: "أهل قرية المصري",
    caption: "إيد واحدة في الحلوة والمُرة",
    subcaption: "روح التعاون والأخوة بين أهل القرية",
    x: 1110, y: 245, w: 970, h: 415,
    startSec: 2.8, endSec: 18.4,
  },
  {
    id: "s02",
    key: "scene02",
    type: "card",
    badge: "مبادرة أ. سامي طُلبة",
    caption: "مقترح جميل بعد خطبة الجمعة",
    subcaption: "تأسيس جمعية مستقلة للمياتم وحالات الوفاة",
    x: 80, y: 245, w: 970, h: 415,
    startSec: 18.4, endSec: 36.0,
  },
  {
    id: "s03",
    key: "scene03",
    type: "card",
    badge: "التكافل وقت الشدة",
    caption: "نقف جنب بعض في الوفاة والمرض",
    subcaption: "نشيل الهم والمصاريف عن أهل المتوفى",
    x: 1420, y: 700, w: 660, h: 405,
    startSec: 36.0, endSec: 75.0,
  },
  {
    id: "s04",
    key: "scene04",
    type: "card",
    badge: "جمعية للقرية كلها",
    caption: "مستقلة وتجمع كل العائلات",
    subcaption: "ملهاش علاقة بالجمعيات الصغيرة — عيلة واحدة",
    x: 80, y: 700, w: 660, h: 405,
    startSec: 75.0, endSec: 103.5,
  },
  {
    id: "s05",
    key: "scene05",
    type: "card",
    badge: "صندوق التكافل الشهري",
    caption: "مثال للنقاش: 100 جنيه شهريًا",
    subcaption: "اشتراك بسيط نعمل بيه مشاريع كبيرة للقرية",
    x: 1420, y: 1145, w: 660, h: 405,
    startSec: 105.5, endSec: 133.5,
  },
  {
    id: "s06c",
    key: "el_cigs",
    type: "card",
    badge: "تمن علبة سجاير!",
    caption: "مبلغ بسيط يتحول لصدقة جارية",
    subcaption: "أثره كبير جدًا لما نتجمع كلنا مع بعض",
    x: 80, y: 1145, w: 660, h: 405,
    startSec: 133.5, endSec: 148.4,
    hasRedX: true,
  },
  {
    id: "s07",
    key: "scene06",
    type: "card",
    badge: "المقابر والإنارة",
    caption: "تنظيف المقابر وإنارتها بالكهرباء",
    x: 1420, y: 1590, w: 660, h: 330,
    startSec: 148.4, endSec: 161.0,
  },
  {
    id: "s08",
    key: "scene07",
    type: "card",
    badge: "الشوارع والمساجد",
    caption: "نظافة قريتنا ورعاية بيوت الله",
    x: 750, y: 1590, w: 640, h: 330,
    startSec: 161.0, endSec: 173.0,
  },
  {
    id: "s09a",
    key: "el_patient",
    type: "mini",
    badge: "دعم المريض",
    caption: "علاج غير القادر",
    x: 515, y: 1648, w: 195, h: 255,
    startSec: 173.0, endSec: 177.8,
  },
  {
    id: "s09b",
    key: "el_family",
    type: "mini",
    badge: "الأسرة المتعسرة",
    caption: "مساعدة المحتاج",
    x: 302, y: 1648, w: 195, h: 255,
    startSec: 177.8, endSec: 182.6,
  },
  {
    id: "s09c",
    key: "el_orphans",
    type: "mini",
    badge: "تزويج اليتيمات",
    caption: "تجهيز وفرحة بيت",
    x: 90, y: 1648, w: 195, h: 255,
    startSec: 182.6, endSec: 200.2,
  },
  {
    id: "s10",
    key: "scene09",
    type: "card",
    badge: "الشفافية والثقة",
    caption: "إدارة واضحة وحسابات معلنة",
    subcaption: "كل جنيه رايح فين قدام أهل القرية",
    x: 1420, y: 1955, w: 660, h: 355,
    startSec: 202.0, endSec: 217.6,
  },
  {
    id: "s11h1",
    key: "el_building",
    type: "scroll",
    badge: "حديث شريف",
    caption: "«المُؤْمِنُ لِلْمُؤْمِنِ كَالْبُنْيَانِ يَشُدُّ بَعْضُهُ بَعْضًا»",
    x: 750, y: 1955, w: 640, h: 355,
    startSec: 217.6, endSec: 238.0,
  },
  {
    id: "s12h2",
    key: "el_heart",
    type: "scroll",
    badge: "حديث شريف",
    caption: "«مَثَلُ الْمُؤْمِنِينَ فِي تَوَادِّهِمْ وَتَرَاحُمِهِمْ كَالْجَسَدِ»",
    subcaption: "إِذَا اشْتَكَى مِنْهُ عُضْوٌ تَدَاعَى لَهُ سَائِرُ الْجَسَدِ",
    x: 80, y: 1955, w: 640, h: 355,
    startSec: 238.0, endSec: 253.5,
  },
  {
    id: "s13",
    key: "scene11",
    type: "card",
    badge: "إيد واحدة لأولادنا",
    caption: "نسيب لأولادنا قرية عنوانها المحبة",
    subcaption: "في الأفراح والأحزان قلب واحد",
    x: 1110, y: 2345, w: 970, h: 315,
    startSec: 253.5, endSec: 275.5,
  },
  {
    id: "s14",
    key: "scene12",
    type: "card",
    badge: "باب النقاش مفتوح",
    caption: "قرية المصري عيلة واحدة — شاركنا برأيك",
    subcaption: "ربنا يجمع قلوبنا على الخير ويديم المحبة",
    x: 80, y: 2345, w: 970, h: 315,
    startSec: 275.5, endSec: 287.2,
  },
];

function getTimings(s: SceneNode) {
  const total = Math.max(2.0, s.endSec - s.startSec);
  const hasLine2 = Boolean(s.subcaption) || s.type === "mini";
  const drawEnd = s.startSec + total * (hasLine2 ? 0.68 : 0.78);
  const line1End = hasLine2 ? s.startSec + total * 0.82 : s.startSec + total * 0.94;
  const line2End = s.startSec + total * 0.94;
  return { drawEnd, line1End, line2End, hasLine2 };
}

interface ArrowDef {
  d: string;
  p0: [number, number];
  p1: [number, number];
  p2: [number, number];
  startSec: number;
  durSec: number;
}
const ARROWS: ArrowDef[] = [
  { d: "M 1220 960 Q 1340 790 1440 665", p0: [1220, 960], p1: [1340, 790], p2: [1440, 665], startSec: 1.7, durSec: 0.9 },
  { d: "M 940 960 Q 820 790 720 665", p0: [940, 960], p1: [820, 790], p2: [720, 665], startSec: 17.8, durSec: 0.6 },
  { d: "M 1352 1030 Q 1390 1005 1416 985", p0: [1352, 1030], p1: [1390, 1005], p2: [1416, 985], startSec: 35.4, durSec: 0.6 },
  { d: "M 808 1030 Q 770 1005 744 985", p0: [808, 1030], p1: [770, 1005], p2: [744, 985], startSec: 74.4, durSec: 0.6 },
  { d: "M 1352 1245 Q 1390 1265 1416 1280", p0: [1352, 1245], p1: [1390, 1265], p2: [1416, 1280], startSec: 105.0, durSec: 0.5 },
  { d: "M 808 1245 Q 770 1265 744 1280", p0: [808, 1245], p1: [770, 1265], p2: [744, 1280], startSec: 133.0, durSec: 0.5 },
  { d: "M 1750 1554 Q 1750 1570 1750 1586", p0: [1750, 1554], p1: [1750, 1570], p2: [1750, 1586], startSec: 147.9, durSec: 0.5 },
  { d: "M 1416 1755 Q 1405 1755 1394 1755", p0: [1416, 1755], p1: [1405, 1755], p2: [1394, 1755], startSec: 160.5, durSec: 0.5 },
  { d: "M 746 1755 Q 735 1755 724 1755", p0: [746, 1755], p1: [735, 1755], p2: [724, 1755], startSec: 172.5, durSec: 0.5 },
  { d: "M 1750 1924 Q 1750 1938 1750 1951", p0: [1750, 1924], p1: [1750, 1938], p2: [1750, 1951], startSec: 201.5, durSec: 0.5 },
  { d: "M 1416 2132 Q 1405 2132 1394 2132", p0: [1416, 2132], p1: [1405, 2132], p2: [1394, 2132], startSec: 217.1, durSec: 0.5 },
  { d: "M 746 2132 Q 735 2132 724 2132", p0: [746, 2132], p1: [735, 2132], p2: [724, 2132], startSec: 237.5, durSec: 0.5 },
  { d: "M 1595 2314 Q 1595 2328 1595 2341", p0: [1595, 2314], p1: [1595, 2328], p2: [1595, 2341], startSec: 253.0, durSec: 0.5 },
  { d: "M 1106 2500 Q 1080 2500 1054 2500", p0: [1106, 2500], p1: [1080, 2500], p2: [1054, 2500], startSec: 275.0, durSec: 0.5 },
];

function quadBezier(p0: [number, number], p1: [number, number], p2: [number, number], t: number) {
  const u = 1 - t;
  return {
    x: u * u * p0[0] + 2 * u * t * p1[0] + t * t * p2[0],
    y: u * u * p0[1] + 2 * u * t * p1[1] + t * t * p2[1],
  };
}

function getArtBox(s: SceneNode) {
  if (s.type === "mini") {
    return { x: s.x + 8, y: s.y + 8, w: s.w - 16, h: 152 };
  }
  if (s.type === "scroll") {
    return { x: s.x + 145, y: s.y + 38, w: 350, h: 175 };
  }
  return { x: s.x + 28, y: s.y + 28, w: s.w - 56, h: s.h - 122 };
}

function getStrokeTip(
  sceneKey: string,
  progress: number,
  imgBox: { x: number; y: number; w: number; h: number }
): { x: number; y: number; active: boolean } {
  const data = STROKES_MAP[sceneKey];
  if (!data || !data.strokes || data.strokes.length === 0 || progress <= 0 || progress >= 1) {
    return { x: imgBox.x + imgBox.w * 0.5, y: imgBox.y + imgBox.h * 0.5, active: false };
  }
  const fitScale = Math.min(imgBox.w / data.w, imgBox.h / data.h);
  const drawW = data.w * fitScale;
  const drawH = data.h * fitScale;
  const offX = imgBox.x + (imgBox.w - drawW) / 2;
  const offY = imgBox.y + (imgBox.h - drawH) / 2;

  const totalLen = data.strokes.reduce((acc, s) => acc + Math.max(1, s.l), 0);
  let target = progress * totalLen;
  for (const s of data.strokes) {
    const sl = Math.max(1, s.l);
    if (target <= sl) {
      const frac = target / sl;
      const pts = s.p;
      const idx = Math.min(pts.length - 1, Math.floor(frac * (pts.length - 1)));
      const pt = pts[idx];
      return {
        x: offX + pt[0] * fitScale,
        y: offY + pt[1] * fitScale,
        active: true,
      };
    }
    target -= sl;
  }
  return { x: imgBox.x + imgBox.w * 0.5, y: imgBox.y + imgBox.h * 0.5, active: false };
}

const StrokeMaskedArtwork: React.FC<{
  sceneKey: string;
  progress: number;
  colorProgress: number;
  width: number;
  height: number;
}> = ({ sceneKey, progress, colorProgress, width, height }) => {
  const data = STROKES_MAP[sceneKey];
  const maskId = `mask_${sceneKey}`;
  const paths = useMemo(() => {
    if (!data || !data.strokes) return [];
    let cum = 0;
    const total = data.strokes.reduce((acc, s) => acc + Math.max(1, s.l), 0);
    return data.strokes.map((s) => {
      const sl = Math.max(1, s.l);
      const startFrac = cum / total;
      cum += sl;
      const endFrac = cum / total;
      const d = s.p
        .map((pt, i) => `${i === 0 ? "M" : "L"}${pt[0]},${pt[1]}`)
        .join(" ");
      return { d, startFrac, endFrac, len: sl };
    });
  }, [data]);

  if (!data || progress <= 0.001) return null;

  return (
    <div
      style={{
        position: "relative",
        width,
        height,
        overflow: "hidden",
        mixBlendMode: "multiply",
      }}
    >
      <svg
        width={width}
        height={height}
        viewBox={`0 0 ${data.w} ${data.h}`}
        preserveAspectRatio="xMidYMid meet"
        style={{ position: "absolute", inset: 0 }}
      >
        <defs>
          <mask id={maskId}>
            <rect x={0} y={0} width={data.w} height={data.h} fill="black" />
            {paths.map((item, idx) => {
              if (progress <= item.startFrac) return null;
              const localP = Math.min(
                1,
                (progress - item.startFrac) / Math.max(0.0001, item.endFrac - item.startFrac)
              );
              return (
                <path
                  key={idx}
                  d={item.d}
                  fill="none"
                  stroke="white"
                  strokeWidth={28}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeDasharray={item.len + 20}
                  strokeDashoffset={(1 - localP) * (item.len + 20)}
                />
              );
            })}
          </mask>
        </defs>
        <image
          href={staticFile(`scenes/${sceneKey}_ink.png`)}
          x={0}
          y={0}
          width={data.w}
          height={data.h}
          preserveAspectRatio="xMidYMid meet"
          mask={`url(#${maskId})`}
        />
      </svg>
      {colorProgress > 0.01 && (
        <Img
          src={staticFile(`scenes/${sceneKey}_color.jpg`)}
          style={{
            position: "absolute",
            inset: 0,
            width: "100%",
            height: "100%",
            objectFit: "contain",
            opacity: colorProgress,
            mixBlendMode: "multiply",
            filter: "contrast(1.06) brightness(1.05)",
          }}
        />
      )}
    </div>
  );
};

export const QaryatRadialV3: React.FC = () => {
  const frame = useCurrentFrame();
  const { width: vw, height: vh } = useVideoConfig();
  const sec = frame / FPS;

  const camKeyframes: { t: number; cx: number; cy: number; scale: number }[] = [
    { t: 0.0, cx: 1080, cy: 1125, scale: 1.45 },
    { t: 1.6, cx: 1080, cy: 1125, scale: 1.45 },
    { t: 2.8, cx: 1595, cy: 410, scale: 1.05 },
    { t: 17.6, cx: 1595, cy: 410, scale: 1.05 },
    { t: 18.8, cx: 565, cy: 410, scale: 1.05 },
    { t: 35.0, cx: 565, cy: 410, scale: 1.05 },
    { t: 36.2, cx: 1750, cy: 902, scale: 1.45 },
    { t: 73.8, cx: 1750, cy: 902, scale: 1.45 },
    { t: 75.0, cx: 410, cy: 902, scale: 1.45 },
    { t: 102.8, cx: 410, cy: 902, scale: 1.45 },
    { t: 103.8, cx: 1080, cy: 860, scale: 0.56 },
    { t: 104.8, cx: 1080, cy: 860, scale: 0.56 },
    { t: 106.0, cx: 1750, cy: 1348, scale: 1.45 },
    { t: 132.5, cx: 1750, cy: 1348, scale: 1.45 },
    { t: 133.8, cx: 410, cy: 1348, scale: 1.45 },
    { t: 147.4, cx: 410, cy: 1348, scale: 1.45 },
    { t: 148.6, cx: 1750, cy: 1755, scale: 1.5 },
    { t: 160.2, cx: 1750, cy: 1755, scale: 1.5 },
    { t: 161.4, cx: 1070, cy: 1755, scale: 1.5 },
    { t: 172.2, cx: 1070, cy: 1755, scale: 1.5 },
    { t: 173.3, cx: 400, cy: 1755, scale: 1.52 },
    { t: 199.8, cx: 400, cy: 1755, scale: 1.52 },
    { t: 200.6, cx: 1080, cy: 1500, scale: 0.55 },
    { t: 201.4, cx: 1080, cy: 1500, scale: 0.55 },
    { t: 202.4, cx: 1750, cy: 2132, scale: 1.48 },
    { t: 216.8, cx: 1750, cy: 2132, scale: 1.48 },
    { t: 218.0, cx: 1070, cy: 2132, scale: 1.48 },
    { t: 237.2, cx: 1070, cy: 2132, scale: 1.48 },
    { t: 238.4, cx: 400, cy: 2132, scale: 1.48 },
    { t: 252.6, cx: 400, cy: 2132, scale: 1.48 },
    { t: 253.8, cx: 1595, cy: 2502, scale: 1.1 },
    { t: 274.5, cx: 1595, cy: 2502, scale: 1.1 },
    { t: 275.8, cx: 565, cy: 2502, scale: 1.1 },
    { t: 286.6, cx: 565, cy: 2502, scale: 1.1 },
    { t: 288.5, cx: 1080, cy: 1350, scale: 0.5 },
    { t: 303.5, cx: 1080, cy: 1350, scale: 0.5 },
  ];

  let cx = 1080;
  let cy = 1350;
  let scale = 0.5;
  for (let i = 0; i < camKeyframes.length - 1; i++) {
    const a = camKeyframes[i];
    const b = camKeyframes[i + 1];
    if (sec >= a.t && sec <= b.t) {
      const p = interpolate(sec, [a.t, b.t], [0, 1], {
        easing: Easing.inOut(Easing.cubic),
        extrapolateLeft: "clamp",
        extrapolateRight: "clamp",
      });
      cx = a.cx + (b.cx - a.cx) * p;
      cy = a.cy + (b.cy - a.cy) * p;
      scale = a.scale + (b.scale - a.scale) * p;
      break;
    }
  }

  const halfW = vw / (2 * scale);
  const halfH = vh / (2 * scale);
  cx = Math.max(halfW, Math.min(BOARD_W - halfW, cx));
  cy = Math.max(halfH, Math.min(BOARD_H - halfH, cy));

  const hubTextP = interpolate(sec, [0.1, 1.1], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const hubSubP = interpolate(sec, [1.1, 1.6], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  let handX = -9999;
  let handY = -9999;
  let handVisible = false;

  if (sec >= 0.1 && sec <= 1.1) {
    handX = 1235 - hubTextP * 310;
    handY = 1140 + Math.sin(frame * 1.1) * 7;
    handVisible = true;
  } else if (sec > 1.1 && sec <= 1.6) {
    handX = 1190 - hubSubP * 220;
    handY = 1225 + Math.sin(frame * 1.1) * 5;
    handVisible = true;
  }

  if (!handVisible) {
    for (const arr of ARROWS) {
      if (sec >= arr.startSec && sec <= arr.startSec + arr.durSec) {
        const ap = (sec - arr.startSec) / arr.durSec;
        const pt = quadBezier(arr.p0, arr.p1, arr.p2, ap);
        handX = pt.x;
        handY = pt.y;
        handVisible = true;
        break;
      }
    }
  }

  if (!handVisible) {
    for (const s of SCENES) {
      const { drawEnd, line1End, line2End, hasLine2 } = getTimings(s);
      if (sec >= s.startSec && sec <= drawEnd) {
        const p = (sec - s.startSec) / Math.max(0.1, drawEnd - s.startSec);
        const tip = getStrokeTip(s.key, p, getArtBox(s));
        if (tip.active) {
          handX = tip.x;
          handY = tip.y;
          handVisible = true;
        }
        break;
      } else if (sec > drawEnd && sec <= line1End) {
        const wp = (sec - drawEnd) / Math.max(0.1, line1End - drawEnd);
        const lineW = s.type === "mini" ? s.w * 0.7 : s.w * 0.56;
        const startX = s.x + s.w / 2 + lineW / 2;
        const y1 = s.type === "mini" ? s.y + s.h - 62 : s.y + s.h - 68;
        handX = startX - wp * lineW;
        handY = y1 + Math.sin(frame * 1.2) * 5;
        handVisible = true;
        break;
      } else if (hasLine2 && sec > line1End && sec <= line2End) {
        const wp = (sec - line1End) / Math.max(0.1, line2End - line1End);
        const lineW = s.type === "mini" ? s.w * 0.68 : s.w * 0.52;
        const startX = s.x + s.w / 2 + lineW / 2;
        const y2 = s.type === "mini" ? s.y + s.h - 32 : s.y + s.h - 32;
        handX = startX - wp * lineW;
        handY = y2 + Math.sin(frame * 1.2) * 4;
        handVisible = true;
        break;
      }
    }
  }

  const tx = vw / 2 - cx * scale;
  const ty = vh / 2 - cy * scale;

  const handRenderW = handConfig.renderW;
  const handRenderH = handConfig.renderH;
  const nibX = handConfig.nibXRatio * handRenderW;
  const nibY = handConfig.nibYRatio * handRenderH;
  const wiggle = Math.sin(frame * 0.65) * 1.5;

  return (
    <AbsoluteFill style={{ backgroundColor: "#EAE0C8", overflow: "hidden" }}>
      <Audio src={staticFile("voiceover.mp3")} />

      <div
        style={{
          position: "absolute",
          left: 0,
          top: 0,
          width: BOARD_W,
          height: BOARD_H,
          transformOrigin: "0 0",
          transform: `translate(${tx}px, ${ty}px) scale(${scale})`,
          background: "radial-gradient(circle at 50% 45%, #F6EFE0 0%, #EFE5CE 65%, #E5D7BA 100%)",
          fontFamily: cairoFont,
          direction: "rtl",
        }}
      >
        <svg
          width={BOARD_W}
          height={BOARD_H}
          style={{ position: "absolute", inset: 0, pointerEvents: "none" }}
        >
          <defs>
            <filter id="paperNoise">
              <feTurbulence type="fractalNoise" baseFrequency="0.75" numOctaves="3" stitchTiles="stitch" />
              <feColorMatrix type="saturate" values="0" />
            </filter>
            <marker
              id="arrowHeadGreen"
              viewBox="0 0 12 12"
              refX="9"
              refY="6"
              markerWidth="8"
              markerHeight="8"
              orient="auto-start-reverse"
            >
              <path d="M 1 1 L 11 6 L 1 11 z" fill="#14532D" />
            </marker>
          </defs>
          <rect width={BOARD_W} height={BOARD_H} filter="url(#paperNoise)" opacity="0.06" />
          <rect
            x={22} y={22} width={BOARD_W - 44} height={BOARD_H - 44}
            rx={24} fill="none" stroke="#14532D" strokeWidth={5}
          />
          <rect
            x={32} y={32} width={BOARD_W - 64} height={BOARD_H - 64}
            rx={18} fill="none" stroke="#14532D" strokeWidth={1.8} strokeDasharray="12 7" opacity="0.55"
          />

          {ARROWS.map((arr, idx) => {
            const ap = interpolate(sec, [arr.startSec, arr.startSec + arr.durSec], [0, 1], {
              extrapolateLeft: "clamp",
              extrapolateRight: "clamp",
            });
            if (ap <= 0.01) return null;
            return (
              <path
                key={idx}
                d={arr.d}
                fill="none"
                stroke="#14532D"
                strokeWidth={5.5}
                strokeLinecap="round"
                markerEnd={ap > 0.85 ? "url(#arrowHeadGreen)" : undefined}
                strokeDasharray={600}
                strokeDashoffset={(1 - ap) * 600}
              />
            );
          })}
        </svg>

        <div
          style={{
            position: "absolute",
            left: 330,
            top: 34,
            width: 1500,
            height: 190,
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
          }}
        >
          <svg width={1500} height={145} style={{ position: "absolute", top: 0, left: 0 }}>
            <path d="M 110 34 L 245 34 L 220 124 L 95 124 L 135 79 Z" fill="#0F3F22" stroke="#111827" strokeWidth={3} />
            <path d="M 1390 34 L 1255 34 L 1280 124 L 1405 124 L 1365 79 Z" fill="#0F3F22" stroke="#111827" strokeWidth={3} />
            <path
              d="M 210 18 Q 750 -4 1290 18 L 1265 118 Q 750 98 235 118 Z"
              fill="#14532D"
              stroke="#111827"
              strokeWidth={4}
            />
            <path d="M 55 48 L 92 60 M 45 80 L 88 80 M 58 112 L 94 100" stroke="#F59E0B" strokeWidth={6} strokeLinecap="round" />
            <path d="M 1445 48 L 1408 60 M 1455 80 L 1412 80 M 1442 112 L 1406 100" stroke="#F59E0B" strokeWidth={6} strokeLinecap="round" />
          </svg>
          <div
            style={{
              position: "relative",
              color: "#FFFFFF",
              fontSize: 60,
              fontWeight: 900,
              lineHeight: 1.05,
              marginTop: 18,
            }}
          >
            قرية المصري
          </div>
          <div
            style={{
              position: "relative",
              color: "#14532D",
              fontSize: 30,
              fontWeight: 800,
              marginTop: 42,
              backgroundColor: "rgba(245, 158, 11, 0.28)",
              padding: "3px 28px",
              borderRadius: 12,
            }}
          >
            إيد واحدة.. وقلب واحد.. وبيت واحد
          </div>
        </div>

        <div
          style={{
            position: "absolute",
            left: 780,
            top: 885,
            width: 600,
            height: 480,
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          <svg width={600} height={480} style={{ position: "absolute", inset: 0 }}>
            <circle cx={300} cy={66} r={34} fill="#FDE047" stroke="#111827" strokeWidth={4} />
            <rect x={286} y={96} width={28} height={18} rx={4} fill="#9CA3AF" stroke="#111827" strokeWidth={3} />
            <path d="M 300 12 L 300 24 M 252 34 L 262 42 M 348 34 L 338 42 M 242 70 L 254 70 M 358 70 L 346 70" stroke="#F59E0B" strokeWidth={5} strokeLinecap="round" />
            <ellipse cx={300} cy={275} rx={272} ry={162} fill="#FBF6EC" stroke="#14532D" strokeWidth={7} />
            <ellipse cx={300} cy={275} rx={256} ry={146} fill="none" stroke="#14532D" strokeWidth={2.5} strokeDasharray="10 6" />
            <path
              d="M 455 320 Q 300 306 145 318"
              fill="none"
              stroke="#F59E0B"
              strokeWidth={11}
              strokeLinecap="round"
              opacity="0.88"
              strokeDasharray={340}
              strokeDashoffset={(1 - hubSubP) * 340}
            />
          </svg>
          <div
            style={{
              position: "relative",
              marginTop: 72,
              fontSize: 64,
              fontWeight: 900,
              color: "#111827",
              lineHeight: 1.15,
              clipPath: `inset(0 0 0 ${(1 - hubTextP) * 100}%)`,
            }}
          >
            قرية المصري
          </div>
          <div
            style={{
              position: "relative",
              marginTop: 18,
              fontSize: 30,
              fontWeight: 800,
              color: "#14532D",
              clipPath: `inset(0 0 0 ${(1 - hubSubP) * 100}%)`,
            }}
          >
            التكافل والتعاون
          </div>
        </div>

        {sec >= 172.0 && (
          <div
            style={{
              position: "absolute",
              left: 80,
              top: 1590,
              width: 640,
              height: 330,
              backgroundColor: "#FBF6EC",
              border: "3px solid #1F2937",
              borderRadius: 20,
            }}
          >
            <div
              style={{
                position: "absolute",
                top: -22,
                left: "50%",
                transform: "translateX(-50%)",
                backgroundColor: "#14532D",
                color: "#FFFFFF",
                fontSize: 28,
                fontWeight: 800,
                padding: "4px 28px",
                borderRadius: 999,
                whiteSpace: "nowrap",
              }}
            >
              مظاهر الخير والتكافل
            </div>
          </div>
        )}

        {SCENES.map((s) => {
          if (sec < s.startSec - 0.1) return null;
          const { drawEnd, line1End, line2End, hasLine2 } = getTimings(s);
          const drawP = interpolate(sec, [s.startSec, drawEnd], [0, 1], {
            extrapolateLeft: "clamp",
            extrapolateRight: "clamp",
          });
          const colorP = interpolate(sec, [drawEnd - 1.2, drawEnd + 0.3], [0, 1], {
            extrapolateLeft: "clamp",
            extrapolateRight: "clamp",
          });
          const line1P = interpolate(sec, [drawEnd, line1End], [0, 1], {
            extrapolateLeft: "clamp",
            extrapolateRight: "clamp",
          });
          const line2P = hasLine2
            ? interpolate(sec, [line1End, line2End], [0, 1], {
                extrapolateLeft: "clamp",
                extrapolateRight: "clamp",
              })
            : 0;
          const cardOpacity = interpolate(sec, [s.startSec - 0.1, s.startSec + 0.3], [0, 1], {
            extrapolateLeft: "clamp",
            extrapolateRight: "clamp",
          });

          const artBox = getArtBox(s);

          if (s.type === "scroll") {
            return (
              <div
                key={s.id}
                style={{
                  position: "absolute",
                  left: s.x,
                  top: s.y,
                  width: s.w,
                  height: s.h,
                  opacity: cardOpacity,
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "center",
                }}
              >
                <svg width={s.w} height={s.h} style={{ position: "absolute", inset: 0 }}>
                  <path
                    d={`M 26 24 Q ${s.w / 2} 14 ${s.w - 26} 24 L ${s.w - 18} ${s.h - 24} Q ${s.w / 2} ${s.h - 12} 18 ${s.h - 24} Z`}
                    fill="#F1E1B8"
                    stroke="#5C4422"
                    strokeWidth={3.5}
                  />
                  <rect x={10} y={14} width={s.w - 20} height={18} rx={9} fill="#DEC58E" stroke="#5C4422" strokeWidth={3} />
                  <rect x={10} y={s.h - 32} width={s.w - 20} height={18} rx={9} fill="#DEC58E" stroke="#5C4422" strokeWidth={3} />
                </svg>
                <div style={{ position: "relative", marginTop: 38 }}>
                  <StrokeMaskedArtwork
                    sceneKey={s.key}
                    progress={drawP}
                    colorProgress={colorP}
                    width={artBox.w}
                    height={artBox.h}
                  />
                </div>
                <div
                  style={{
                    position: "relative",
                    clipPath: `inset(0 0 0 ${(1 - line1P) * 100}%)`,
                    fontFamily: amiriFont,
                    fontSize: 28,
                    fontWeight: 700,
                    color: "#1F2937",
                    textAlign: "center",
                    padding: "4px 26px 0",
                    lineHeight: 1.35,
                  }}
                >
                  {s.caption}
                </div>
                {s.subcaption && (
                  <div
                    style={{
                      position: "relative",
                      clipPath: `inset(0 0 0 ${(1 - line2P) * 100}%)`,
                      fontFamily: amiriFont,
                      fontSize: 22,
                      fontWeight: 700,
                      color: "#14532D",
                      textAlign: "center",
                      padding: "0 24px",
                    }}
                  >
                    {s.subcaption}
                  </div>
                )}
              </div>
            );
          }

          if (s.type === "mini") {
            return (
              <div
                key={s.id}
                style={{
                  position: "absolute",
                  left: s.x,
                  top: s.y,
                  width: s.w,
                  height: s.h,
                  opacity: cardOpacity,
                  backgroundColor: "#FFFDF7",
                  border: "2.5px solid #14532D",
                  borderRadius: 16,
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "center",
                  padding: "8px 6px",
                }}
              >
                <StrokeMaskedArtwork
                  sceneKey={s.key}
                  progress={drawP}
                  colorProgress={colorP}
                  width={artBox.w}
                  height={artBox.h}
                />
                <div
                  style={{
                    clipPath: `inset(0 0 0 ${(1 - line1P) * 100}%)`,
                    fontSize: 21,
                    fontWeight: 900,
                    color: "#14532D",
                    textAlign: "center",
                    marginTop: 6,
                    lineHeight: 1.15,
                  }}
                >
                  {s.badge}
                </div>
                <div
                  style={{
                    clipPath: `inset(0 0 0 ${(1 - line2P) * 100}%)`,
                    fontSize: 17,
                    fontWeight: 700,
                    color: "#374151",
                    textAlign: "center",
                    marginTop: 2,
                  }}
                >
                  {s.caption}
                </div>
              </div>
            );
          }

          return (
            <div
              key={s.id}
              style={{
                position: "absolute",
                left: s.x,
                top: s.y,
                width: s.w,
                height: s.h,
                opacity: cardOpacity,
                backgroundColor: "#FBF6EC",
                border: "3.2px solid #1F2937",
                borderRadius: 22,
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
              }}
            >
              <div
                style={{
                  position: "absolute",
                  top: -22,
                  backgroundColor: "#14532D",
                  color: "#FFFFFF",
                  fontSize: 28,
                  fontWeight: 800,
                  padding: "4px 28px",
                  borderRadius: 999,
                  border: "2px solid #111827",
                  whiteSpace: "nowrap",
                }}
              >
                {s.badge}
              </div>

              <div style={{ position: "relative", marginTop: 28, width: artBox.w, height: artBox.h }}>
                <StrokeMaskedArtwork
                  sceneKey={s.key}
                  progress={drawP}
                  colorProgress={colorP}
                  width={artBox.w}
                  height={artBox.h}
                />
                {s.hasRedX && line1P > 0.05 && (
                  <svg
                    width={artBox.w}
                    height={artBox.h}
                    style={{ position: "absolute", inset: 0, pointerEvents: "none" }}
                  >
                    <path
                      d={`M ${artBox.w * 0.34} ${artBox.h * 0.14} L ${artBox.w * 0.66} ${artBox.h * 0.86}`}
                      stroke="#DC2626"
                      strokeWidth={18}
                      strokeLinecap="round"
                      strokeDasharray={400}
                      strokeDashoffset={(1 - line1P) * 400}
                    />
                    <path
                      d={`M ${artBox.w * 0.66} ${artBox.h * 0.14} L ${artBox.w * 0.34} ${artBox.h * 0.86}`}
                      stroke="#DC2626"
                      strokeWidth={18}
                      strokeLinecap="round"
                      strokeDasharray={400}
                      strokeDashoffset={(1 - Math.max(0, (line1P - 0.3) / 0.7)) * 400}
                    />
                  </svg>
                )}
              </div>

              <div style={{ textAlign: "center", padding: "4px 18px 0" }}>
                <div
                  style={{
                    clipPath: `inset(0 0 0 ${(1 - line1P) * 100}%)`,
                    fontSize: 30,
                    fontWeight: 900,
                    color: "#111827",
                    lineHeight: 1.2,
                  }}
                >
                  ✓ {s.caption}
                </div>
                {s.subcaption && (
                  <div
                    style={{
                      clipPath: `inset(0 0 0 ${(1 - line2P) * 100}%)`,
                      fontSize: 22,
                      fontWeight: 700,
                      color: "#14532D",
                      marginTop: 4,
                    }}
                  >
                    {s.subcaption}
                  </div>
                )}
              </div>
            </div>
          );
        })}

        {handVisible && (
          <Img
            src={staticFile("hand-anime-long.png")}
            style={{
              position: "absolute",
              left: handX - nibX,
              top: handY - nibY + wiggle,
              width: handRenderW,
              height: handRenderH,
              pointerEvents: "none",
            }}
          />
        )}
      </div>
    </AbsoluteFill>
  );
};
