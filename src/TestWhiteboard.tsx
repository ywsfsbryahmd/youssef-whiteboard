import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame } from "remotion";
import { evolvePath, getLength, getPointAtLength } from "@remotion/paths";
import { loadFont } from "@remotion/google-fonts/Cairo";

const { fontFamily } = loadFont();

const HOUSE_PATH =
  "M 240 860 L 540 620 L 840 860 L 840 1200 L 240 1200 Z M 470 1200 L 470 1010 L 610 1010 L 610 1200";

export const TestWhiteboard: React.FC = () => {
  const frame = useCurrentFrame();

  const drawProgress = interpolate(frame, [10, 100], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  const textOpacity = interpolate(frame, [95, 120], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  const evolution = evolvePath(drawProgress, HOUSE_PATH);
  const totalLen = getLength(HOUSE_PATH);
  const penPos = getPointAtLength(HOUSE_PATH, drawProgress * totalLen);
  const showPen = drawProgress > 0 && drawProgress < 1;

  return (
    <AbsoluteFill
      style={{
        backgroundColor: "#FAF8F5",
        fontFamily,
        justifyContent: "center",
        alignItems: "center",
      }}
    >
      <svg width="1080" height="1920" viewBox="0 0 1080 1920">
        <path
          d={HOUSE_PATH}
          fill="none"
          stroke="#1E293B"
          strokeWidth={12}
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeDasharray={evolution.strokeDasharray}
          strokeDashoffset={evolution.strokeDashoffset}
        />
        {showPen && (
          <g transform={`translate(${penPos.x}, ${penPos.y})`}>
            <circle cx="0" cy="0" r="10" fill="#0F766E" />
            <line
              x1="0"
              y1="0"
              x2="75"
              y2="-120"
              stroke="#0F766E"
              strokeWidth="18"
              strokeLinecap="round"
            />
          </g>
        )}
      </svg>

      <div
        dir="rtl"
        style={{
          position: "absolute",
          bottom: 340,
          width: "88%",
          textAlign: "center",
          opacity: textOpacity,
          color: "#0F172A",
          fontSize: 72,
          fontWeight: 700,
          lineHeight: 1.4,
        }}
      >
        عزبة المصري.. إيد واحدة
      </div>
    </AbsoluteFill>
  );
};
