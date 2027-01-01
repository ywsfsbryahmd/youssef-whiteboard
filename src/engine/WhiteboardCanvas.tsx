import React from "react";
import { AbsoluteFill, Img, interpolate, staticFile, useCurrentFrame } from "remotion";
import { evolvePath, getLength, getPointAtLength } from "@remotion/paths";
import { loadFont } from "@remotion/google-fonts/Cairo";
import { CameraKeyframe, WhiteboardObject } from "./types";
import { getCameraState } from "./camera";

const { fontFamily } = loadFont();

interface Props {
  objects: WhiteboardObject[];
  cameraTrack: CameraKeyframe[];
  finalBanner?: {
    text: string;
    startFrame: number;
  };
}

const HAND_DISPLAY_SIZE = 540;
// Exact measured nib ratio in 512x512 hand-anime.png: (91, 150)
const NIB_OFFSET_X = (91 / 512) * HAND_DISPLAY_SIZE;
const NIB_OFFSET_Y = (150 / 512) * HAND_DISPLAY_SIZE;

export const WhiteboardCanvas: React.FC<Props> = ({
  objects,
  cameraTrack,
  finalBanner,
}) => {
  const frame = useCurrentFrame();
  const cam = getCameraState(frame, cameraTrack);

  let activeHandWorld: { x: number; y: number; drawing: boolean } | null = null;
  let lastCompletedHandWorld: { x: number; y: number; endFrame: number } | null = null;

  const renderedObjects = objects.map((obj) => {
    const scale = obj.scale ?? 1;
    let cursor = obj.startFrame;

    const strokeElements = obj.strokes.map((st, idx) => {
      const sStart = cursor;
      const sEnd = sStart + st.durationFrames;
      cursor = sEnd + (st.gapAfterFrames ?? 3);

      const progress = interpolate(frame, [sStart, sEnd], [0, 1], {
        extrapolateLeft: "clamp",
        extrapolateRight: "clamp",
      });

      const len = getLength(st.d);
      const evolved = evolvePath(progress, st.d);

      if (frame >= sStart && frame <= sEnd) {
        const pt = getPointAtLength(st.d, progress * len);
        activeHandWorld = {
          x: obj.x + pt.x * scale,
          y: obj.y + pt.y * scale,
          drawing: true,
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

      if (progress <= 0) return null;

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
    const fillOpacity = interpolate(frame, [objEndFrame - 6, objEndFrame + 14], [0, 1], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    });

    const labelOpacity = interpolate(frame, [objEndFrame - 2, objEndFrame + 15], [0, 1], {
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
            x={obj.label.x - 360}
            y={obj.label.y}
            width={720}
            height={140}
            style={{ overflow: "visible" }}
          >
            <div
              dir="rtl"
              style={{
                fontFamily,
                fontSize: obj.label.fontSize ?? 54,
                fontWeight: 700,
                color: obj.label.color ?? "#0F172A",
                textAlign: "center",
                opacity: labelOpacity,
              }}
            >
              {obj.label.text}
            </div>
          </foreignObject>
        )}
      </g>
    );
  });

  // Smooth hand presence & exit
  let handScreenX = 1400;
  let handScreenY = 2100;
  let handOpacity = 0;

  if (activeHandWorld) {
    const jitterX = Math.sin(frame * 1.7) * 2.5;
    const jitterY = Math.cos(frame * 2.1) * 2.0;
    handScreenX = (activeHandWorld.x - cam.x) * cam.zoom + 540 + jitterX;
    handScreenY = (activeHandWorld.y - cam.y) * cam.zoom + 960 + jitterY;
    handOpacity = 1;
  } else if (lastCompletedHandWorld) {
    const sinceEnd = frame - lastCompletedHandWorld.endFrame;
    if (sinceEnd < 18) {
      const exitT = interpolate(sinceEnd, [0, 18], [0, 1], {
        extrapolateLeft: "clamp",
        extrapolateRight: "clamp",
      });
      const baseX = (lastCompletedHandWorld.x - cam.x) * cam.zoom + 540;
      const baseY = (lastCompletedHandWorld.y - cam.y) * cam.zoom + 960;
      handScreenX = baseX + exitT * 140;
      handScreenY = baseY + exitT * 180;
      handOpacity = 1 - exitT;
    }
  }

  const bannerOpacity = finalBanner
    ? interpolate(frame, [finalBanner.startFrame, finalBanner.startFrame + 22], [0, 1], {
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
      {/* Infinite Whiteboard SVG World */}
      <svg
        width="1080"
        height="1920"
        viewBox="0 0 1080 1920"
        style={{ position: "absolute", inset: 0 }}
      >
        <defs>
          <pattern
            id="paperDots"
            width="48"
            height="48"
            patternUnits="userSpaceOnUse"
          >
            <circle cx="24" cy="24" r="1.5" fill="#CBD5E1" opacity="0.55" />
          </pattern>
        </defs>

        <g transform={`translate(${worldTx}, ${worldTy}) scale(${cam.zoom})`}>
          <rect x="-1000" y="-1000" width="6000" height="6000" fill="url(#paperDots)" />
          {renderedObjects}
        </g>
      </svg>

      {/* Anime Drawing Hand Overlay in Screen Space */}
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
            filter: "drop-shadow(8px 14px 12px rgba(15, 23, 42, 0.14))",
          }}
        />
      )}

      {/* Final Reveal Banner */}
      {finalBanner && bannerOpacity > 0.01 && (
        <div
          dir="rtl"
          style={{
            position: "absolute",
            bottom: 180,
            left: 60,
            right: 60,
            opacity: bannerOpacity,
            backgroundColor: "rgba(250, 248, 244, 0.94)",
            border: "4px solid #0F766E",
            borderRadius: 28,
            padding: "26px 36px",
            textAlign: "center",
            boxShadow: "0 16px 40px rgba(15, 23, 42, 0.10)",
          }}
        >
          <div
            style={{
              fontSize: 60,
              fontWeight: 800,
              color: "#0F172A",
              lineHeight: 1.35,
            }}
          >
            {finalBanner.text}
          </div>
        </div>
      )}
    </AbsoluteFill>
  );
};
