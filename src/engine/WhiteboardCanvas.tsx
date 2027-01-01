import React from "react";
import { AbsoluteFill, Img, interpolate, staticFile, useCurrentFrame } from "remotion";
import { evolvePath, getLength, getPointAtLength } from "@remotion/paths";
import { loadFont } from "@remotion/google-fonts/Cairo";
import { CameraKeyframe, CaptionItem, WhiteboardObject } from "./types";
import { getCameraState } from "./camera";

const { fontFamily } = loadFont();

interface Props {
  objects: WhiteboardObject[];
  cameraTrack: CameraKeyframe[];
  captions?: CaptionItem[];
  finalBanner?: {
    text: string;
    subtext?: string;
    startFrame: number;
  };
}

const HAND_DISPLAY_SIZE = 680;
const NIB_OFFSET_X = (91 / 512) * HAND_DISPLAY_SIZE;
const NIB_OFFSET_Y = (150 / 512) * HAND_DISPLAY_SIZE;

export const WhiteboardCanvas: React.FC<Props> = ({
  objects,
  cameraTrack,
  captions = [],
  finalBanner,
}) => {
  const frame = useCurrentFrame();
  const currentSec = frame / 30;
  const cam = getCameraState(frame, cameraTrack);

  let activeHandWorld: { x: number; y: number } | null = null;
  let lastCompletedHandWorld: { x: number; y: number; endFrame: number } | null = null;

  const renderedObjects = objects.map((obj) => {
    const scale = obj.scale ?? 1;
    let cursor = obj.startFrame;

    const strokeElements = obj.strokes.map((st, idx) => {
      const sStart = cursor;
      const sEnd = sStart + st.durationFrames;
      cursor = sEnd + (st.gapAfterFrames ?? 2);

      const progress = interpolate(frame, [sStart, sEnd], [0, 1], {
        extrapolateLeft: "clamp",
        extrapolateRight: "clamp",
      });

      if (progress <= 0) return null;

      const len = getLength(st.d);
      const evolved = evolvePath(progress, st.d);

      if (frame >= sStart && frame <= sEnd) {
        const pt = getPointAtLength(st.d, progress * len);
        activeHandWorld = {
          x: obj.x + pt.x * scale,
          y: obj.y + pt.y * scale,
        };
      } else if (frame > sEnd) {
        const endPt = getPointAtLength(st.d, len);
        if (!lastCompletedHandWorld || sEnd > lastCompletedHandWorld.endFrame) {
          lastCompletedHandWorld = {
            x: obj.x + endPt.x * scale,
            y: obj.y + endPt.y * scale,
            endFrame: sEnd,
          };
        }
      }

      return (
        <path
          key={`${obj.id}-st-${idx}`}
          d={st.d}
          fill="none"
          stroke={st.color ?? "#1E293B"}
          strokeWidth={st.width ?? 7}
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeDasharray={evolved.strokeDasharray}
          strokeDashoffset={evolved.strokeDashoffset}
        />
      );
    });

    const objEndFrame = cursor;
    const fillOpacity = interpolate(frame, [objEndFrame - 8, objEndFrame + 14], [0, 1], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    });

    const labelOpacity = interpolate(frame, [objEndFrame - 4, objEndFrame + 14], [0, 1], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    });

    return (
      <g key={obj.id} transform={`translate(${obj.x}, ${obj.y}) scale(${scale})`}>
        {obj.fills &&
          fillOpacity > 0 &&
          obj.fills.map((f, idx) => (
            <path
              key={`${obj.id}-fill-${idx}`}
              d={f.d}
              fill={f.color}
              opacity={(f.opacity ?? 0.85) * fillOpacity}
            />
          ))}
        {strokeElements}
        {obj.label && labelOpacity > 0 && (
          <foreignObject
            x={obj.label.x - 420}
            y={obj.label.y}
            width={840}
            height={260}
            style={{ overflow: "visible" }}
          >
            <div
              dir="rtl"
              style={{
                fontFamily,
                textAlign: "center",
                opacity: labelOpacity,
              }}
            >
              <div
                style={{
                  fontSize: obj.label.fontSize ?? 50,
                  fontWeight: 800,
                  color: obj.label.color ?? "#0F172A",
                  lineHeight: 1.35,
                }}
              >
                {obj.label.text}
              </div>
              {obj.label.subtext && (
                <div
                  style={{
                    fontSize: 34,
                    fontWeight: 600,
                    color: "#475569",
                    marginTop: 8,
                    lineHeight: 1.45,
                  }}
                >
                  {obj.label.subtext}
                </div>
              )}
            </div>
          </foreignObject>
        )}
      </g>
    );
  });

  let handScreenX = 1400;
  let handScreenY = 2200;
  let handOpacity = 0;

  if (activeHandWorld) {
    const jitterX = Math.sin(frame * 1.6) * 2.2;
    const jitterY = Math.cos(frame * 2.0) * 1.8;
    handScreenX = (activeHandWorld.x - cam.x) * cam.zoom + 540 + jitterX;
    handScreenY = (activeHandWorld.y - cam.y) * cam.zoom + 960 + jitterY;
    handOpacity = 1;
  } else if (lastCompletedHandWorld) {
    const sinceEnd = frame - lastCompletedHandWorld.endFrame;
    if (sinceEnd < 20) {
      const exitT = interpolate(sinceEnd, [0, 20], [0, 1], {
        extrapolateLeft: "clamp",
        extrapolateRight: "clamp",
      });
      const baseX = (lastCompletedHandWorld.x - cam.x) * cam.zoom + 540;
      const baseY = (lastCompletedHandWorld.y - cam.y) * cam.zoom + 960;
      handScreenX = baseX + exitT * 180;
      handScreenY = baseY + exitT * 220;
      handOpacity = 1 - exitT;
    }
  }

  const activeCaption = captions.find(
    (c) => currentSec >= c.startSec && currentSec < c.endSec
  );

  const bannerOpacity = finalBanner
    ? interpolate(frame, [finalBanner.startFrame, finalBanner.startFrame + 28], [0, 1], {
        extrapolateLeft: "clamp",
        extrapolateRight: "clamp",
      })
    : 0;

  const worldTx = 540 - cam.x * cam.zoom;
  const worldTy = 960 - cam.y * cam.zoom;

  return (
    <AbsoluteFill
      style={{
        backgroundColor: "#FAF8F4",
        overflow: "hidden",
        fontFamily,
      }}
    >
      <svg
        width="1080"
        height="1920"
        viewBox="0 0 1080 1920"
        style={{ position: "absolute", inset: 0 }}
      >
        <defs>
          <pattern id="paperDots" width="52" height="52" patternUnits="userSpaceOnUse">
            <circle cx="26" cy="26" r="1.6" fill="#CBD5E1" opacity="0.55" />
          </pattern>
        </defs>

        <g transform={`translate(${worldTx}, ${worldTy}) scale(${cam.zoom})`}>
          <rect x="-1500" y="-1500" width="8500" height="9500" fill="url(#paperDots)" />
          {renderedObjects}
        </g>
      </svg>

      {handOpacity > 0.01 && (
        <Img
          src={staticFile("hand-anime.png")}
          style={{
            position: "absolute",
            width: HAND_DISPLAY_SIZE,
            height: HAND_DISPLAY_SIZE,
            left: handScreenX - NIB_OFFSET_X,
            top: handScreenY - NIB_OFFSET_Y,
            opacity: handOpacity,
            pointerEvents: "none",
            filter: "drop-shadow(8px 14px 14px rgba(15, 23, 42, 0.14))",
          }}
        />
      )}

      {activeCaption && bannerOpacity < 0.2 && (
        <div
          dir="rtl"
          style={{
            position: "absolute",
            bottom: 130,
            left: 52,
            right: 52,
            backgroundColor: "rgba(255, 255, 255, 0.93)",
            borderRight: `10px solid ${activeCaption.accentColor ?? "#0F766E"}`,
            borderRadius: 22,
            padding: "22px 30px",
            boxShadow: "0 12px 32px rgba(15, 23, 42, 0.10)",
            textAlign: "center",
          }}
        >
          <div
            style={{
              fontSize: 42,
              fontWeight: 700,
              color: "#0F172A",
              lineHeight: 1.45,
            }}
          >
            {activeCaption.text}
          </div>
        </div>
      )}

      {finalBanner && bannerOpacity > 0.01 && (
        <div
          dir="rtl"
          style={{
            position: "absolute",
            bottom: 140,
            left: 48,
            right: 48,
            opacity: bannerOpacity,
            backgroundColor: "rgba(250, 248, 244, 0.96)",
            border: "4px solid #0F766E",
            borderRadius: 28,
            padding: "26px 30px",
            textAlign: "center",
            boxShadow: "0 18px 42px rgba(15, 23, 42, 0.14)",
          }}
        >
          <div
            style={{
              fontSize: 48,
              fontWeight: 800,
              color: "#0F766E",
              lineHeight: 1.35,
            }}
          >
            {finalBanner.text}
          </div>
          {finalBanner.subtext && (
            <div
              style={{
                fontSize: 34,
                fontWeight: 700,
                color: "#D97706",
                marginTop: 10,
              }}
            >
              {finalBanner.subtext}
            </div>
          )}
        </div>
      )}
    </AbsoluteFill>
  );
};
