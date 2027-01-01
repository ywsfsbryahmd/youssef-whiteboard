import React from "react";
import { WhiteboardCanvas } from "../engine/WhiteboardCanvas";
import { CameraKeyframe, WhiteboardObject } from "../engine/types";

const DEMO_OBJECTS: WhiteboardObject[] = [
  // Zone 1: Village Houses & Palm Tree (Ezbet El-Masry)
  {
    id: "zone1-village",
    startFrame: 8,
    x: 420,
    y: 620,
    scale: 1,
    fills: [
      { d: "M 120 260 L 290 120 L 460 260 Z", color: "#D97706", opacity: 0.25 },
      { d: "M 250 420 L 250 320 L 330 320 L 330 420 Z", color: "#0F766E", opacity: 0.3 },
      { d: "M 490 290 L 620 190 L 750 290 Z", color: "#0F766E", opacity: 0.22 },
      { d: "M 70 110 m -42 0 a 42 42 0 1 0 84 0 a 42 42 0 1 0 -84 0", color: "#F59E0B", opacity: 0.35 },
    ],
    strokes: [
      // Ground line
      { d: "M 40 420 Q 410 405 790 420", durationFrames: 18, width: 7 },
      // Main house walls & roof (sequential single strokes)
      { d: "M 130 260 L 130 420 L 450 420 L 450 260", durationFrames: 24, width: 8 },
      { d: "M 110 265 L 290 120 L 470 265", durationFrames: 20, width: 8 },
      // Door
      { d: "M 250 420 L 250 320 L 330 320 L 330 420", durationFrames: 16, width: 7 },
      // Second neighbor house connected right beside it
      { d: "M 500 290 L 500 420 L 740 420 L 740 290", durationFrames: 20, width: 7 },
      { d: "M 485 295 L 620 190 L 755 295", durationFrames: 16, width: 7 },
      // Warm sun
      { d: "M 70 68 A 42 42 0 1 1 69.9 68", durationFrames: 14, width: 6, color: "#D97706" },
    ],
    label: {
      text: "عزبة المصري.. بيوت وعائلات",
      x: 410,
      y: 465,
      fontSize: 52,
      color: "#0F172A",
    },
  },

  // Connecting Hand-Drawn Road/Arrow from Zone 1 -> Zone 2
  {
    id: "connector-road",
    startFrame: 145,
    x: 0,
    y: 0,
    scale: 1,
    strokes: [
      {
        d: "M 1220 1050 C 1480 1050, 1450 1480, 1720 1560",
        durationFrames: 36,
        width: 9,
        color: "#0F766E",
      },
      {
        d: "M 1685 1525 L 1725 1562 L 1678 1585",
        durationFrames: 10,
        width: 9,
        color: "#0F766E",
      },
    ],
  },

  // Zone 2: Solidarity Box + Heart (صندوق التكافل)
  {
    id: "zone2-solidarity",
    startFrame: 195,
    x: 1740,
    y: 1320,
    scale: 1,
    fills: [
      { d: "M 180 240 L 540 240 L 540 480 L 180 480 Z", color: "#0F766E", opacity: 0.16 },
      { d: "M 360 155 C 360 115, 300 100, 300 145 C 300 185, 360 218, 360 218 C 360 218, 420 185, 420 145 C 420 100, 360 115, 360 155 Z", color: "#D97706", opacity: 0.42 },
    ],
    strokes: [
      // Charity Box Body
      { d: "M 180 240 L 540 240 L 540 480 L 180 480 Z", durationFrames: 26, width: 8 },
      // Box Top Lid
      { d: "M 155 240 L 210 190 L 510 190 L 565 240", durationFrames: 18, width: 8 },
      // Coin Slot
      { d: "M 300 215 L 420 215", durationFrames: 10, width: 8, color: "#0F766E" },
      // Heart rising above slot
      {
        d: "M 360 155 C 360 115, 300 100, 300 145 C 300 185, 360 218, 360 218 C 360 218, 420 185, 420 145 C 420 100, 360 115, 360 155",
        durationFrames: 26,
        width: 8,
        color: "#D97706",
      },
      // Decorative underline
      { d: "M 120 510 Q 360 495 600 510", durationFrames: 14, width: 6, color: "#0F766E" },
    ],
    label: {
      text: "صندوق التكافل.. إيد واحدة",
      x: 360,
      y: 540,
      fontSize: 52,
      color: "#0F766E",
    },
  },
];

const CAMERA_TRACK: CameraKeyframe[] = [
  // Focus tightly on Zone 1 (Village)
  { frame: 0, x: 830, y: 920, zoom: 1.05 },
  { frame: 140, x: 830, y: 920, zoom: 1.05 },
  // Smooth glide following the connecting arrow to Zone 2
  { frame: 195, x: 2100, y: 1680, zoom: 1.05 },
  { frame: 295, x: 2100, y: 1680, zoom: 1.05 },
  // Signature VideoScribe Zoom-Out Reveal showing the entire connected whiteboard!
  { frame: 335, x: 1460, y: 1380, zoom: 0.44 },
  { frame: 360, x: 1460, y: 1380, zoom: 0.44 },
];

export const DemoInfiniteCanvas: React.FC = () => {
  return (
    <WhiteboardCanvas
      objects={DEMO_OBJECTS}
      cameraTrack={CAMERA_TRACK}
      finalBanner={{
        text: "عزبة المصري.. إيد واحدة، وقلب واحد",
        startFrame: 315,
      }}
    />
  );
};
