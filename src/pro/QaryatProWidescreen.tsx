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
import scenesMetaRaw from "../../public/scenes/scenes_meta.json";
import {
  PRO_STATIONS,
  WORLD_W,
  WORLD_H,
  STATION_W,
  STATION_H,
  getStationCenter,
  ProStation,
} from "./scenesData";

const { fontFamily: cairoFont } = loadCairo("normal", {
  weights: ["600", "700", "800"],
  subsets: ["arabic"],
});
const { fontFamily: amiriFont } = loadAmiri("normal", {
  weights: ["400", "700"],
  subsets: ["arabic"],
});

interface SceneMeta {
  bbox: [number, number, number, number];
  dRange: [number, number];
  waypoints: [number, number][];
}
const SCENES_META = scenesMetaRaw as Record<string, SceneMeta>;

const HAND_NIB_X = 91;
const HAND_NIB_Y = 150;
const HAND_SIZE = 440;
const ZOOM_OUT_START = 287.0;

const ART_X = 44;
const ART_Y = 205;
const ART_W = 1040;
const ART_H = 585;

const TEXT_RIGHT_X = 1810;
const TEXT_LEFT_X = 1125;
const TEXT_TOP_Y = 225;

function lerp(a: number, b: number, t: number) {
  return a + (b - a) * t;
}

function clamp01(t: number) {
  return Math.max(0, Math.min(1, t));
}

function sampleWaypoints(pts: [number, number][], t: number): [number, number] {
  if (!pts || pts.length === 0) return [0.5, 0.5];
  const scaled = clamp01(t) * (pts.length - 1);
  const i = Math.min(Math.floor(scaled), pts.length - 2);
  const frac = scaled - i;
  return [
    lerp(pts[i][0], pts[i + 1][0], frac),
    lerp(pts[i][1], pts[i + 1][1], frac),
  ];
}

function getConnectorPath(a: ProStation, b: ProStation) {
  const ca = getStationCenter(a);
  const cb = getStationCenter(b);
  let x1 = ca.cx;
  let y1 = ca.cy;
  let x2 = cb.cx;
  let y2 = cb.cy;

  if (a.row === b.row) {
    const dir = b.col > a.col ? 1 : -1;
    x1 = ca.cx + dir * (STATION_W * 0.49);
    x2 = cb.cx - dir * (STATION_W * 0.49);
    const mx = (x1 + x2) / 2;
    const my = (y1 + y2) / 2 - 42;
    return { x1, y1, mx, my, x2, y2, d: `M ${x1} ${y1} Q ${mx} ${my} ${x2} ${y2}` };
  } else {
    y1 = ca.cy + STATION_H * 0.49;
    y2 = cb.cy - STATION_H * 0.49;
    const mx = (x1 + x2) / 2 + (a.col === 0 ? -70 : 70);
    const my = (y1 + y2) / 2;
    return { x1, y1, mx, my, x2, y2, d: `M ${x1} ${y1} Q ${mx} ${my} ${x2} ${y2}` };
  }
}

function sampleQuad(x1: number, y1: number, mx: number, my: number, x2: number, y2: number, t: number) {
  const u = 1 - t;
  return {
    x: u * u * x1 + 2 * u * t * mx + t * t * x2,
    y: u * u * y1 + 2 * u * t * my + t * t * y2,
  };
}

export const QaryatProWidescreen: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps, width, height } = useVideoConfig();
  const sec = frame / fps;

  const camera = useMemo(() => {
    if (sec >= ZOOM_OUT_START) {
      const lastC = getStationCenter(PRO_STATIONS[PRO_STATIONS.length - 1]);
      const t = clamp01((sec - ZOOM_OUT_START) / 5.5);
      const ease = Easing.inOut(Easing.cubic)(t);
      const targetScale = Math.min(width / (WORLD_W + 220), height / (WORLD_H + 280));
      return {
        cx: lerp(lastC.cx, WORLD_W / 2, ease),
        cy: lerp(lastC.cy, WORLD_H / 2 - 40, ease),
        scale: lerp(1.0, targetScale, ease),
      };
    }

    let idx = 0;
    for (let i = 0; i < PRO_STATIONS.length; i++) {
      if (sec >= PRO_STATIONS[i].startSec) idx = i;
    }
    const curr = PRO_STATIONS[idx];
    const currC = getStationCenter(curr);

    if (idx === 0) {
      const t = clamp01(sec / 1.0);
      return {
        cx: currC.cx,
        cy: currC.cy,
        scale: lerp(1.06, 1.0, Easing.out(Easing.cubic)(t)),
      };
    }

    const prev = PRO_STATIONS[idx - 1];
    const prevC = getStationCenter(prev);
    const panDur = 1.25;
    const local = sec - curr.startSec;

    if (local < panDur) {
      const t = Easing.inOut(Easing.cubic)(clamp01(local / panDur));
      const dip = Math.sin(t * Math.PI) * 0.14;
      return {
        cx: lerp(prevC.cx, currC.cx, t),
        cy: lerp(prevC.cy, currC.cy, t),
        scale: 1.0 - dip,
      };
    }

    return { cx: currC.cx, cy: currC.cy, scale: 1.0 };
  }, [sec, width, height]);

  const handState = useMemo(() => {
    if (sec >= ZOOM_OUT_START - 0.5) {
      const fade = clamp01((ZOOM_OUT_START + 0.3 - sec) / 0.8);
      const lastC = getStationCenter(PRO_STATIONS[PRO_STATIONS.length - 1]);
      return { wx: lastC.x + 1200, wy: lastC.y + 650, opacity: fade, angle: 0 };
    }

    let idx = 0;
    for (let i = 0; i < PRO_STATIONS.length; i++) {
      if (sec >= PRO_STATIONS[i].startSec) idx = i;
    }
    const st = PRO_STATIONS[idx];
    const stPos = getStationCenter(st);
    const local = sec - st.startSec;
    const jitterX = Math.sin(frame * 0.85) * 4.5;
    const jitterY = Math.cos(frame * 1.1) * 5.5;

    if (idx > 0 && local < 1.2) {
      const prev = PRO_STATIONS[idx - 1];
      const conn = getConnectorPath(prev, st);
      const t = clamp01((local - 0.1) / 1.0);
      const pt = sampleQuad(conn.x1, conn.y1, conn.mx, conn.my, conn.x2, conn.y2, t);
      return { wx: pt.x, wy: pt.y, opacity: 1, angle: -4 };
    }

    const bannerStart = idx === 0 ? 0.2 : 1.2;
    const bannerEnd = bannerStart + 1.1;
    if (local >= bannerStart && local < bannerEnd) {
      const t = clamp01((local - bannerStart) / (bannerEnd - bannerStart));
      const wx = stPos.x + lerp(STATION_W - 140, 260, t);
      const wy = stPos.y + 78 + jitterY * 0.7;
      return { wx, wy, opacity: 1, angle: Math.sin(frame * 0.5) * 2.5 };
    }

    const sketchStart = bannerEnd;
    const inkDur = st.sketchDur * 0.68;
    const colorDur = st.sketchDur * 0.32;
    const sketchEnd = sketchStart + st.sketchDur;
    const meta = SCENES_META[st.id];

    if (local >= sketchStart && local < sketchStart + inkDur) {
      const t = clamp01((local - sketchStart) / inkDur);
      const [nx, ny] = sampleWaypoints(meta?.waypoints || [], t);
      return {
        wx: stPos.x + ART_X + nx * ART_W + jitterX,
        wy: stPos.y + ART_Y + ny * ART_H + jitterY,
        opacity: 1,
        angle: Math.sin(frame * 0.65) * 4,
      };
    }

    if (local >= sketchStart + inkDur && local < sketchEnd) {
      const t = clamp01((local - (sketchStart + inkDur)) / colorDur);
      const [bx0, by0, bx1, by1] = meta?.bbox || [0.1, 0.1, 0.9, 0.9];
      const wx = stPos.x + ART_X + lerp(bx0, bx1, t) * ART_W;
      const wy = stPos.y + ART_Y + (lerp(by0, by1, 0.5) + Math.sin(t * Math.PI * 5) * (by1 - by0) * 0.35) * ART_H;
      return { wx, wy, opacity: 1, angle: -6 + Math.sin(t * 14) * 5 };
    }

    for (let li = 0; li < st.lines.length; li++) {
      const line = st.lines[li];
      const lineY = stPos.y + TEXT_TOP_Y + li * (line.isHadith ? 132 : 122) + 46;
      const lStart = line.startOffset;
      const lEnd = lStart + line.duration;

      if (local >= lStart && local <= lEnd + 0.55) {
        if (local <= lEnd) {
          const t = clamp01((local - lStart) / line.duration);
          const wx = stPos.x + lerp(TEXT_RIGHT_X - 24, TEXT_LEFT_X + 30, t);
          const wy = lineY + Math.sin(frame * 1.15) * 7;
          return { wx, wy, opacity: 1, angle: Math.sin(frame * 0.5) * 3 };
        } else {
          const t = clamp01((local - lEnd) / 0.55);
          const wx = stPos.x + lerp(TEXT_LEFT_X + 30, TEXT_RIGHT_X - 80, t);
          const wy = lineY + 30;
          return { wx, wy, opacity: 1, angle: -3 };
        }
      }
    }

    const nextLineIdx = st.lines.findIndex((l) => l.startOffset > local);
    if (nextLineIdx >= 0) {
      const prevEnd =
        nextLineIdx === 0
          ? sketchEnd
          : st.lines[nextLineIdx - 1].startOffset + st.lines[nextLineIdx - 1].duration + 0.55;
      const nextStart = st.lines[nextLineIdx].startOffset;
      const t = clamp01((local - prevEnd) / Math.max(0.4, nextStart - prevEnd));
      const targetY = stPos.y + TEXT_TOP_Y + nextLineIdx * (st.lines[nextLineIdx].isHadith ? 132 : 122) + 46;
      const prevY =
        nextLineIdx === 0
          ? stPos.y + ART_Y + ART_H * 0.5
          : stPos.y + TEXT_TOP_Y + (nextLineIdx - 1) * 122 + 76;
      return {
        wx: stPos.x + lerp(TEXT_LEFT_X + 120, TEXT_RIGHT_X - 20, Easing.inOut(Easing.quad)(t)),
        wy: lerp(prevY, targetY, Easing.inOut(Easing.quad)(t)),
        opacity: 0.92,
        angle: 2,
      };
    }

    const lastLine = st.lines[st.lines.length - 1];
    const restStart = lastLine.startOffset + lastLine.duration + 0.55;
    const fade = clamp01(1 - (local - restStart) / 1.2);
    return {
      wx: stPos.x + TEXT_LEFT_X + 60,
      wy: stPos.y + TEXT_TOP_Y + st.lines.length * 122 + 40,
      opacity: fade * 0.9,
      angle: 4,
    };
  }, [sec, frame]);

  const worldTransform = `translate(${width / 2}px, ${height / 2}px) scale(${camera.scale}) translate(${-camera.cx}px, ${-camera.cy}px)`;
  const handScreenX = (handState.wx - camera.cx) * camera.scale + width / 2;
  const handScreenY = (handState.wy - camera.cy) * camera.scale + height / 2;
  const handScale = Math.max(0.65, Math.min(1.05, camera.scale));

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
          opacity: 0.045,
          pointerEvents: "none",
        }}
      >
        <filter id="paperGrain">
          <feTurbulence type="fractalNoise" baseFrequency="0.75" numOctaves="3" stitchTiles="stitch" />
        </filter>
        <rect width="100%" height="100%" filter="url(#paperGrain)" />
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
        <div
          style={{
            position: "absolute",
            left: 0,
            top: 55,
            width: WORLD_W,
            display: "flex",
            justifyContent: "center",
            direction: "rtl",
            opacity: interpolate(sec, [ZOOM_OUT_START + 1.0, ZOOM_OUT_START + 3.0], [0, 1], {
              extrapolateLeft: "clamp",
              extrapolateRight: "clamp",
            }),
          }}
        >
          <div
            style={{
              backgroundColor: "#1E2926",
              color: "#FAF8F4",
              padding: "28px 96px",
              borderRadius: 28,
              fontSize: 92,
              fontWeight: 800,
              border: "6px solid #B87D14",
              boxShadow: "0 16px 40px rgba(0,0,0,0.12)",
            }}
          >
            قرية المصري.. إيد واحدة، وقلب واحد، وبيت واحد
          </div>
        </div>

        <svg
          width={WORLD_W}
          height={WORLD_H}
          style={{ position: "absolute", left: 0, top: 0, pointerEvents: "none" }}
        >
          <defs>
            <marker
              id="arrowOlive"
              markerWidth="14"
              markerHeight="14"
              refX="10"
              refY="7"
              orient="auto"
            >
              <path d="M 1 1 L 12 7 L 1 13 z" fill="#2D6A4F" />
            </marker>
          </defs>
          {PRO_STATIONS.slice(1).map((st, idx) => {
            const prev = PRO_STATIONS[idx];
            const conn = getConnectorPath(prev, st);
            const prog = clamp01((sec - (st.startSec + 0.1)) / 1.0);
            if (prog <= 0) return null;
            return (
              <path
                key={`conn-${st.id}`}
                d={conn.d}
                fill="none"
                stroke="#2D6A4F"
                strokeWidth={11}
                strokeLinecap="round"
                strokeDasharray="1600"
                strokeDashoffset={1600 * (1 - prog)}
                markerEnd={prog > 0.85 ? "url(#arrowOlive)" : undefined}
              />
            );
          })}
        </svg>

        {PRO_STATIONS.map((st, idx) => {
          const pos = getStationCenter(st);
          const local = sec - st.startSec;
          if (local < -0.5) return null;

          const bannerStart = idx === 0 ? 0.2 : 1.2;
          const bannerProg = clamp01((local - bannerStart) / 1.1);

          const sketchStart = bannerStart + 1.1;
          const inkDur = st.sketchDur * 0.68;
          const colorDur = st.sketchDur * 0.32;
          const inkProg = clamp01((local - sketchStart) / inkDur);
          const colorProg = clamp01((local - (sketchStart + inkDur)) / colorDur);

          const meta = SCENES_META[st.id];
          const [dMin, dMax] = meta?.dRange || [0.05, 0.95];
          const dCurr = lerp(dMin - 0.04, dMax + 0.12, inkProg);
          const topX = Math.max(0, Math.min(100, (dCurr / 0.65) * 100));
          const botX = Math.max(0, Math.min(100, ((dCurr - 0.35) / 0.65) * 100));
          const inkClip =
            inkProg >= 0.99
              ? "none"
              : `polygon(0% 0%, ${topX}% 0%, ${botX}% 100%, 0% 100%)`;

          const colorClip =
            colorProg >= 0.99
              ? "none"
              : `inset(0% ${Math.max(0, (1 - colorProg) * 100)}% 0% 0%)`;

          const isHadithStation = st.id === "scene10";

          return (
            <div
              key={st.id}
              style={{
                position: "absolute",
                left: pos.x,
                top: pos.y,
                width: STATION_W,
                height: STATION_H,
                borderRadius: 34,
                border: "4px solid rgba(45, 106, 79, 0.22)",
                backgroundColor: "#FAF8F4",
                boxShadow: "0 14px 40px rgba(30,41,38,0.06)",
                overflow: "hidden",
              }}
            >
              <div
                style={{
                  position: "absolute",
                  top: 26,
                  left: 44,
                  right: 44,
                  height: 98,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "flex-start",
                  direction: "rtl",
                  clipPath: `inset(0% 0% 0% ${(1 - bannerProg) * 100}%)`,
                }}
              >
                <div
                  style={{
                    width: "100%",
                    height: "100%",
                    backgroundColor: "#1E2926",
                    borderRadius: 20,
                    borderRight: `14px solid ${st.accent}`,
                    display: "flex",
                    alignItems: "center",
                    padding: "0 34px",
                    gap: 24,
                  }}
                >
                  <span
                    style={{
                      backgroundColor: st.accent,
                      color: "#FAF8F4",
                      fontSize: 34,
                      fontWeight: 800,
                      padding: "6px 20px",
                      borderRadius: 12,
                    }}
                  >
                    {st.num}
                  </span>
                  <span
                    style={{
                      color: "#FAF8F4",
                      fontSize: 44,
                      fontWeight: 800,
                      letterSpacing: "0.2px",
                    }}
                  >
                    {st.title}
                  </span>
                </div>
              </div>

              <div
                style={{
                  position: "absolute",
                  left: ART_X,
                  top: ART_Y,
                  width: ART_W,
                  height: ART_H,
                  borderRadius: 22,
                  overflow: "hidden",
                }}
              >
                {inkProg > 0 && (
                  <Img
                    src={staticFile(`scenes/${st.id}_ink.png`)}
                    style={{
                      position: "absolute",
                      inset: 0,
                      width: "100%",
                      height: "100%",
                      objectFit: "contain",
                      clipPath: inkClip,
                      opacity: colorProg > 0.85 ? 1 - (colorProg - 0.85) * 3 : 0.95,
                    }}
                  />
                )}
                {colorProg > 0 && (
                  <Img
                    src={staticFile(`scenes/${st.id}_color.jpg`)}
                    style={{
                      position: "absolute",
                      inset: 0,
                      width: "100%",
                      height: "100%",
                      objectFit: "contain",
                      clipPath: colorClip,
                    }}
                  />
                )}
              </div>

              <div
                style={{
                  position: "absolute",
                  left: TEXT_LEFT_X - 24,
                  top: TEXT_TOP_Y - 26,
                  width: TEXT_RIGHT_X - TEXT_LEFT_X + 44,
                  bottom: 44,
                  borderRadius: 26,
                  padding: "28px 26px",
                  backgroundColor: isHadithStation ? "#FDF6E3" : "rgba(255,255,255,0.45)",
                  border: isHadithStation
                    ? "4px double #B87D14"
                    : "2.5px dashed rgba(45,106,79,0.28)",
                  direction: "rtl",
                  display: "flex",
                  flexDirection: "column",
                  justifyContent: "flex-start",
                  gap: isHadithStation ? 22 : 24,
                }}
              >
                {st.lines.map((line, li) => {
                  const lProg = clamp01((local - line.startOffset) / line.duration);
                  const accProg = clamp01(
                    (local - (line.startOffset + line.duration)) / 0.5
                  );
                  if (lProg <= 0) return null;

                  return (
                    <div
                      key={`${st.id}-l-${li}`}
                      style={{
                        position: "relative",
                        minHeight: line.isHadith ? 105 : 94,
                        display: "flex",
                        alignItems: "center",
                        gap: 16,
                        clipPath: `inset(0% 0% 0% ${(1 - lProg) * 100}%)`,
                      }}
                    >
                      {!line.isHadith && (
                        <div
                          style={{
                            width: 34,
                            height: 34,
                            borderRadius: "50%",
                            backgroundColor: line.color,
                            color: "#FAF8F4",
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "center",
                            fontSize: 22,
                            fontWeight: 800,
                            flexShrink: 0,
                          }}
                        >
                          ✓
                        </div>
                      )}

                      <div style={{ flex: 1 }}>
                        <div
                          style={{
                            fontFamily: line.isHadith ? amiriFont : cairoFont,
                            fontSize: line.isHadith ? 40 : 35,
                            fontWeight: 700,
                            lineHeight: line.isHadith ? 1.55 : 1.38,
                            color: line.color,
                          }}
                        >
                          {line.text}
                        </div>

                        {accProg > 0 && line.highlight && (
                          <svg
                            width="100%"
                            height="16"
                            viewBox="0 0 560 16"
                            style={{ display: "block", marginTop: 4 }}
                          >
                            <path
                              d="M 550 8 Q 380 2 220 9 T 10 7"
                              fill="none"
                              stroke={line.color}
                              strokeWidth="5"
                              strokeLinecap="round"
                              strokeDasharray="600"
                              strokeDashoffset={600 * (1 - accProg)}
                              opacity={0.75}
                            />
                          </svg>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>

      {handState.opacity > 0.01 && (
        <Img
          src={staticFile("hand-anime.png")}
          style={{
            position: "absolute",
            left: handScreenX - HAND_NIB_X * (HAND_SIZE / 512) * handScale,
            top: handScreenY - HAND_NIB_Y * (HAND_SIZE / 512) * handScale,
            width: HAND_SIZE * handScale,
            height: HAND_SIZE * handScale,
            opacity: handState.opacity,
            transformOrigin: `${HAND_NIB_X * (HAND_SIZE / 512) * handScale}px ${HAND_NIB_Y * (HAND_SIZE / 512) * handScale}px`,
            transform: `rotate(${handState.angle}deg)`,
            pointerEvents: "none",
            filter: "drop-shadow(10px 16px 14px rgba(0,0,0,0.22))",
          }}
        />
      )}
    </AbsoluteFill>
  );
};
