import React from "react";
import { WhiteboardCanvas } from "../engine/WhiteboardCanvas";
import { CameraKeyframe, CaptionItem, WhiteboardObject } from "../engine/types";

const F = (sec: number) => Math.round(sec * 30);

// 12 Interconnected Stations laid out on a 3x4 winding Infinite Canvas
const STATIONS: WhiteboardObject[] = [
  // 1. Village & Smiling Cartoon Neighbors (0s - 17.5s) -> Center (600, 650)
  {
    id: "st1-village",
    startFrame: F(0.5),
    x: 200,
    y: 350,
    fills: [
      { d: "M 90 250 L 230 130 L 370 250 Z", color: "#D97706", opacity: 0.25 },
      { d: "M 410 270 L 530 175 L 650 270 Z", color: "#0F766E", opacity: 0.22 },
      { d: "M 720 110 m -42 0 a 42 42 0 1 0 84 0 a 42 42 0 1 0 -84 0", color: "#F59E0B", opacity: 0.35 },
    ],
    strokes: [
      { d: "M 30 410 Q 400 392 770 410", durationFrames: 24, width: 7 },
      { d: "M 100 250 L 100 408 L 360 408 L 360 250", durationFrames: 30, width: 8 },
      { d: "M 80 255 L 230 130 L 380 255", durationFrames: 26, width: 8 },
      { d: "M 195 408 L 195 315 L 265 315 L 265 408", durationFrames: 22, width: 7, color: "#0F766E" },
      { d: "M 420 270 L 420 408 L 640 408 L 640 270", durationFrames: 26, width: 7 },
      { d: "M 405 275 L 530 175 L 655 275", durationFrames: 22, width: 7 },
      // Cartoon Person 1 (smiling villager)
      { d: "M 280 480 A 28 28 0 1 1 279.9 480", durationFrames: 18, width: 6, color: "#0F766E" },
      { d: "M 280 536 L 280 610", durationFrames: 14, width: 7, color: "#0F766E" },
      { d: "M 240 560 L 320 560", durationFrames: 14, width: 6, color: "#0F766E" },
      // Cartoon Person 2 holding hands
      { d: "M 370 480 A 28 28 0 1 1 369.9 480", durationFrames: 18, width: 6, color: "#D97706" },
      { d: "M 370 536 L 370 610", durationFrames: 14, width: 7, color: "#D97706" },
      { d: "M 320 560 L 420 560", durationFrames: 14, width: 6, color: "#D97706" },
      // Cartoon Person 3 holding hands
      { d: "M 460 480 A 28 28 0 1 1 459.9 480", durationFrames: 18, width: 6, color: "#0284C7" },
      { d: "M 460 536 L 460 610", durationFrames: 14, width: 7, color: "#0284C7" },
      { d: "M 420 560 L 500 560", durationFrames: 14, width: 6, color: "#0284C7" },
      // Warm sun
      { d: "M 720 68 A 42 42 0 1 1 719.9 68", durationFrames: 18, width: 6, color: "#D97706" },
    ],
    label: {
      text: "قرية المصري.. أهل المحبة والتعاون",
      x: 400,
      y: 645,
      color: "#0F766E",
    },
  },

  // Arrow 1 -> 2
  {
    id: "arr-1-2",
    startFrame: F(16.0),
    x: 0,
    y: 0,
    strokes: [
      { d: "M 1020 720 Q 1240 650 1440 720", durationFrames: 32, width: 8, color: "#0F766E" },
      { d: "M 1410 695 L 1445 720 L 1408 742", durationFrames: 10, width: 8, color: "#0F766E" },
    ],
  },

  // 2. Prof. Sami Tolba after Friday Prayer (17.5s - 36s) -> Center (1850, 650)
  {
    id: "st2-sami",
    startFrame: F(18.0),
    x: 1460,
    y: 350,
    fills: [
      { d: "M 160 310 Q 260 170 360 310 Z", color: "#0F766E", opacity: 0.24 },
      { d: "M 555 215 m -48 0 a 48 48 0 1 0 96 0 a 48 48 0 1 0 -96 0", color: "#F59E0B", opacity: 0.38 },
    ],
    strokes: [
      // Mosque silhouette after Jumuah
      { d: "M 90 430 L 430 430", durationFrames: 20, width: 7 },
      { d: "M 140 430 L 140 310 L 380 310 L 380 430", durationFrames: 28, width: 8 },
      { d: "M 160 310 Q 260 170 360 310", durationFrames: 24, width: 8, color: "#0F766E" },
      { d: "M 260 165 L 260 205", durationFrames: 12, width: 6, color: "#D97706" },
      // Minaret
      { d: "M 390 430 L 390 190 L 430 190 L 430 430", durationFrames: 26, width: 7 },
      { d: "M 385 190 L 410 140 L 435 190", durationFrames: 16, width: 7, color: "#0F766E" },
      // Cartoon speaker character (Prof. Sami) + Golden Lightbulb Idea
      { d: "M 555 320 A 38 38 0 1 1 554.9 320", durationFrames: 22, width: 7 },
      { d: "M 495 450 Q 555 390 615 450", durationFrames: 22, width: 8, color: "#0F766E" },
      // Lightbulb
      { d: "M 555 168 A 46 46 0 1 1 554.9 168", durationFrames: 22, width: 7, color: "#D97706" },
      { d: "M 535 268 L 575 268", durationFrames: 10, width: 7, color: "#D97706" },
      { d: "M 555 130 L 555 100", durationFrames: 10, width: 6, color: "#F59E0B" },
      { d: "M 615 165 L 642 145", durationFrames: 10, width: 6, color: "#F59E0B" },
      { d: "M 495 165 L 468 145", durationFrames: 10, width: 6, color: "#F59E0B" },
    ],
    label: {
      text: "اقتراح الأستاذ سامي طلبة",
      subtext: "بعد خطبة الجمعة — جمعية العزاء والتكافل",
      x: 390,
      y: 500,
      color: "#0F172A",
    },
  },

  // Arrow 2 -> 3
  {
    id: "arr-2-3",
    startFrame: F(34.5),
    x: 0,
    y: 0,
    strokes: [
      { d: "M 2250 720 Q 2460 650 2670 720", durationFrames: 32, width: 8, color: "#0F766E" },
      { d: "M 2640 695 L 2675 720 L 2638 742", durationFrames: 10, width: 8, color: "#0F766E" },
    ],
  },

  // 3. Standing with Bereaved Family & Illness Relief (36s - 69s) -> Center (3080, 650)
  {
    id: "st3-support",
    startFrame: F(36.5),
    x: 2700,
    y: 350,
    fills: [
      { d: "M 380 220 C 380 160, 290 140, 290 210 C 290 270, 380 325, 380 325 C 380 325, 470 270, 470 210 C 470 140, 380 160, 380 220 Z", color: "#BE123C", opacity: 0.25 },
    ],
    strokes: [
      // Compassionate Heart
      { d: "M 380 220 C 380 160, 290 140, 290 210 C 290 270, 380 325, 380 325 C 380 325, 470 270, 470 210 C 470 140, 380 160, 380 220", durationFrames: 38, width: 9, color: "#BE123C" },
      // Supporting hands cupping under the heart
      { d: "M 170 350 Q 260 420 375 385", durationFrames: 28, width: 8, color: "#0F766E" },
      { d: "M 590 350 Q 500 420 385 385", durationFrames: 28, width: 8, color: "#0F766E" },
      // Family silhouettes beside
      { d: "M 220 260 A 26 26 0 1 1 219.9 260", durationFrames: 18, width: 6 },
      { d: "M 185 340 Q 220 300 255 340", durationFrames: 18, width: 7 },
      { d: "M 540 260 A 26 26 0 1 1 539.9 260", durationFrames: 18, width: 6 },
      { d: "M 505 340 Q 540 300 575 340", durationFrames: 18, width: 7 },
      // Medical relief symbol (crescent)
      { d: "M 640 160 A 42 42 0 1 0 640 230 A 30 30 0 1 1 640 160", durationFrames: 26, width: 7, color: "#0284C7" },
    ],
    label: {
      text: "سند حقيقي لأهل المتوفى",
      subtext: "تخفيف أعباء المرض والعلاج والعزاء",
      x: 380,
      y: 470,
      color: "#BE123C",
    },
  },

  // Arrow 3 -> 4 (Curves down to Row 2 Right)
  {
    id: "arr-3-4",
    startFrame: F(67.5),
    x: 0,
    y: 0,
    strokes: [
      { d: "M 3080 1040 Q 3150 1240 3080 1420", durationFrames: 32, width: 8, color: "#0F766E" },
      { d: "M 3055 1390 L 3080 1425 L 3104 1390", durationFrames: 10, width: 8, color: "#0F766E" },
    ],
  },

  // 4. Independent All-Village Association (69s - 105.4s) -> Center (3080, 1800)
  {
    id: "st4-onefamily",
    startFrame: F(69.5),
    x: 2700,
    y: 1460,
    fills: [
      { d: "M 380 260 m -210 0 a 210 210 0 1 0 420 0 a 210 210 0 1 0 -420 0", color: "#0F766E", opacity: 0.12 },
    ],
    strokes: [
      // Small family circles inside
      { d: "M 280 210 A 48 48 0 1 1 279.9 210", durationFrames: 24, width: 6, color: "#475569" },
      { d: "M 480 210 A 48 48 0 1 1 479.9 210", durationFrames: 24, width: 6, color: "#475569" },
      { d: "M 380 315 A 48 48 0 1 1 379.9 315", durationFrames: 24, width: 6, color: "#475569" },
      // Big unifying circle embracing ALL families
      { d: "M 380 50 A 210 210 0 1 1 379.9 50", durationFrames: 50, width: 10, color: "#0F766E" },
      // Connecting unity lines
      { d: "M 325 225 L 435 225", durationFrames: 16, width: 6, color: "#D97706" },
      { d: "M 305 265 L 350 320", durationFrames: 16, width: 6, color: "#D97706" },
      { d: "M 455 265 L 410 320", durationFrames: 16, width: 6, color: "#D97706" },
    ],
    label: {
      text: "قرية المصري كلها عيلة واحدة",
      subtext: "مستقلة عن الجمعيات الصغيرة — وتجمع الكل وقت المصيبة",
      x: 380,
      y: 515,
      color: "#0F766E",
    },
  },

  // Arrow 4 -> 5 (Part 2 Hook Transition!)
  {
    id: "arr-4-5",
    startFrame: F(105.0),
    x: 0,
    y: 0,
    strokes: [
      { d: "M 2680 1800 Q 2460 1720 2260 1800", durationFrames: 34, width: 10, color: "#D97706" },
      { d: "M 2292 1775 L 2255 1800 L 2292 1825", durationFrames: 10, width: 10, color: "#D97706" },
    ],
  },

  // 5. Youth Hook + Monthly Solidarity Box (106.3s - 127.9s) -> Center (1850, 1800)
  {
    id: "st5-monthly-box",
    startFrame: F(106.8),
    x: 1470,
    y: 1460,
    fills: [
      { d: "M 180 230 L 580 230 L 580 480 L 180 480 Z", color: "#0F766E", opacity: 0.18 },
      { d: "M 380 105 m -48 0 a 48 48 0 1 0 96 0 a 48 48 0 1 0 -96 0", color: "#F59E0B", opacity: 0.40 },
    ],
    strokes: [
      { d: "M 180 230 L 580 230 L 580 480 L 180 480 Z", durationFrames: 36, width: 9 },
      { d: "M 150 230 L 210 175 L 550 175 L 610 230", durationFrames: 26, width: 8 },
      { d: "M 310 202 L 450 202", durationFrames: 16, width: 9, color: "#0F766E" },
      // Golden Coin above box
      { d: "M 380 57 A 48 48 0 1 1 379.9 57", durationFrames: 24, width: 8, color: "#D97706" },
      // Spark rays
      { d: "M 285 95 L 250 75", durationFrames: 10, width: 6, color: "#F59E0B" },
      { d: "M 475 95 L 510 75", durationFrames: 10, width: 6, color: "#F59E0B" },
    ],
    label: {
      text: "طب بص بقى.. الجمعية الشهرية!",
      subtext: "صندوق تكافل مشترك لتطوير القرية كلها",
      x: 380,
      y: 520,
      color: "#D97706",
    },
  },

  // Arrow 5 -> 6
  {
    id: "arr-5-6",
    startFrame: F(126.5),
    x: 0,
    y: 0,
    strokes: [
      { d: "M 1450 1800 Q 1240 1720 1030 1800", durationFrames: 32, width: 8, color: "#D97706" },
      { d: "M 1062 1775 L 1025 1800 L 1062 1825", durationFrames: 10, width: 8, color: "#D97706" },
    ],
  },

  // 6. 100 EGP Example -> Growing Impact Bars (127.9s - 148.8s) -> Center (600, 1800)
  {
    id: "st6-100egp",
    startFrame: F(128.5),
    x: 220,
    y: 1460,
    fills: [
      { d: "M 150 380 L 240 380 L 240 460 L 150 460 Z", color: "#0284C7", opacity: 0.28 },
      { d: "M 280 310 L 370 310 L 370 460 L 280 460 Z", color: "#0F766E", opacity: 0.30 },
      { d: "M 410 230 L 500 230 L 500 460 L 410 460 Z", color: "#0F766E", opacity: 0.42 },
      { d: "M 540 140 L 630 140 L 630 460 L 540 460 Z", color: "#D97706", opacity: 0.42 },
    ],
    strokes: [
      { d: "M 100 460 L 680 460", durationFrames: 22, width: 8 },
      { d: "M 150 460 L 150 380 L 240 380 L 240 460", durationFrames: 24, width: 7, color: "#0284C7" },
      { d: "M 280 460 L 280 310 L 370 310 L 370 460", durationFrames: 26, width: 7, color: "#0F766E" },
      { d: "M 410 460 L 410 230 L 500 230 L 500 460", durationFrames: 28, width: 7, color: "#0F766E" },
      { d: "M 540 460 L 540 140 L 630 140 L 630 460", durationFrames: 32, width: 8, color: "#D97706" },
      // Upward growth arrow
      { d: "M 160 320 Q 370 210 560 95", durationFrames: 28, width: 8, color: "#D97706" },
      { d: "M 522 92 L 564 92 L 548 130", durationFrames: 12, width: 8, color: "#D97706" },
    ],
    label: {
      text: "مثال: 100 جنيه شهريًا فقط",
      subtext: "بعد شهور قليلة = مبلغ محترم يصنع فرقًا ملموسًا",
      x: 380,
      y: 505,
      color: "#0F172A",
    },
  },

  // Arrow 6 -> 7 (Down to Row 3 Left)
  {
    id: "arr-6-7",
    startFrame: F(147.5),
    x: 0,
    y: 0,
    strokes: [
      { d: "M 600 2180 Q 530 2380 600 2560", durationFrames: 32, width: 8, color: "#0F766E" },
      { d: "M 575 2530 L 600 2565 L 624 2530", durationFrames: 10, width: 8, color: "#0F766E" },
    ],
  },

  // 7. Cemetery Cleanliness & Streetlamp Lighting (148.8s - 161s) -> Center (600, 2940)
  {
    id: "st7-cemetery-lights",
    startFrame: F(149.2),
    x: 220,
    y: 2600,
    fills: [
      { d: "M 225 170 L 140 370 L 310 370 Z", color: "#F59E0B", opacity: 0.22 },
      { d: "M 545 170 L 460 370 L 630 370 Z", color: "#F59E0B", opacity: 0.22 },
    ],
    strokes: [
      // Clean cemetery wall
      { d: "M 80 430 L 680 430", durationFrames: 20, width: 8 },
      { d: "M 110 430 L 110 340 L 650 340 L 650 430", durationFrames: 30, width: 7, color: "#475569" },
      // Electric Pole 1 + Glowing Lamp
      { d: "M 170 430 L 170 150 L 235 150", durationFrames: 28, width: 8, color: "#1E293B" },
      { d: "M 225 150 A 18 18 0 1 1 224.9 150", durationFrames: 14, width: 7, color: "#D97706" },
      // Electric Pole 2 + Glowing Lamp
      { d: "M 490 430 L 490 150 L 555 150", durationFrames: 28, width: 8, color: "#1E293B" },
      { d: "M 545 150 A 18 18 0 1 1 544.9 150", durationFrames: 14, width: 7, color: "#D97706" },
      // Overhead power wire
      { d: "M 170 190 Q 330 225 490 190", durationFrames: 18, width: 5, color: "#0284C7" },
      // Light rays
      { d: "M 225 190 L 225 235", durationFrames: 10, width: 5, color: "#F59E0B" },
      { d: "M 545 190 L 545 235", durationFrames: 10, width: 5, color: "#F59E0B" },
    ],
    label: {
      text: "تنظيف وإنارة المقابر بالكهرباء",
      subtext: "عمدان إنارة وحفاظ دائم على حرمتها ونظافتها",
      x: 380,
      y: 475,
      color: "#D97706",
    },
  },

  // Arrow 7 -> 8
  {
    id: "arr-7-8",
    startFrame: F(160.0),
    x: 0,
    y: 0,
    strokes: [
      { d: "M 1020 2940 Q 1240 2860 1440 2940", durationFrames: 28, width: 8, color: "#0F766E" },
      { d: "M 1410 2915 L 1445 2940 L 1408 2964", durationFrames: 10, width: 8, color: "#0F766E" },
    ],
  },

  // 8. Clean Paved Streets + Mosque Maintenance (161s - 178.8s) -> Center (1850, 2940)
  {
    id: "st8-roads-mosque",
    startFrame: F(161.5),
    x: 1470,
    y: 2600,
    fills: [
      { d: "M 140 450 L 290 230 L 360 230 L 490 450 Z", color: "#475569", opacity: 0.16 },
      { d: "M 480 285 Q 570 165 660 285 Z", color: "#0F766E", opacity: 0.28 },
    ],
    strokes: [
      // Perspective Paved Road
      { d: "M 130 450 L 285 230", durationFrames: 24, width: 8 },
      { d: "M 470 450 L 355 230", durationFrames: 24, width: 8 },
      { d: "M 320 265 L 320 315", durationFrames: 12, width: 7, color: "#D97706" },
      { d: "M 315 350 L 315 415", durationFrames: 12, width: 7, color: "#D97706" },
      // Green tree beside road
      { d: "M 140 370 L 140 270", durationFrames: 14, width: 7, color: "#78350F" },
      { d: "M 140 215 A 45 45 0 1 1 139.9 215", durationFrames: 20, width: 7, color: "#0F766E" },
      // Mosque dome & minaret on right
      { d: "M 465 440 L 465 285 L 675 285 L 675 440 L 465 440", durationFrames: 30, width: 8 },
      { d: "M 480 285 Q 570 165 660 285", durationFrames: 24, width: 8, color: "#0F766E" },
      { d: "M 570 160 L 570 198", durationFrames: 10, width: 6, color: "#D97706" },
      { d: "M 545 440 L 545 360 Q 570 330 595 360 L 595 440", durationFrames: 20, width: 7, color: "#0F766E" },
    ],
    label: {
      text: "رصف الشوارع وصيانة المساجد",
      subtext: "شوارع نظيفة ومساجد عامرة تليق بأهل القرية",
      x: 390,
      y: 485,
      color: "#0F766E",
    },
  },

  // Arrow 8 -> 9
  {
    id: "arr-8-9",
    startFrame: F(177.5),
    x: 0,
    y: 0,
    strokes: [
      { d: "M 2250 2940 Q 2460 2860 2670 2940", durationFrames: 28, width: 8, color: "#0F766E" },
      { d: "M 2640 2915 L 2675 2940 L 2638 2964", durationFrames: 10, width: 8, color: "#0F766E" },
    ],
  },

  // 9. Patients, Struggling Families & Orphan Marriage (178.8s - 198s) -> Center (3080, 2940)
  {
    id: "st9-charity",
    startFrame: F(179.2),
    x: 2700,
    y: 2600,
    fills: [
      { d: "M 180 260 m -62 0 a 62 62 0 1 0 124 0 a 62 62 0 1 0 -124 0", color: "#0284C7", opacity: 0.18 },
      { d: "M 560 280 m -55 0 a 55 55 0 1 0 110 0 a 55 55 0 1 0 -110 0", color: "#BE123C", opacity: 0.18 },
    ],
    strokes: [
      // Medical Cross / Aid badge
      { d: "M 180 198 A 62 62 0 1 1 179.9 198", durationFrames: 24, width: 7, color: "#0284C7" },
      { d: "M 180 225 L 180 295", durationFrames: 14, width: 10, color: "#0284C7" },
      { d: "M 145 260 L 215 260", durationFrames: 14, width: 10, color: "#0284C7" },
      // Family Home in Center
      { d: "M 310 350 L 310 250 L 450 250 L 450 350 Z", durationFrames: 26, width: 7 },
      { d: "M 295 255 L 380 185 L 465 255", durationFrames: 22, width: 7, color: "#0F766E" },
      // Two Interlocking Marriage Rings
      { d: "M 535 245 A 42 42 0 1 1 534.9 245", durationFrames: 24, width: 7, color: "#D97706" },
      { d: "M 590 245 A 42 42 0 1 1 589.9 245", durationFrames: 24, width: 7, color: "#BE123C" },
    ],
    label: {
      text: "علاج المرضى وتزويج اليتيمات",
      subtext: "مساندة الأسر المتعسرة وكل محتاج في القرية",
      x: 380,
      y: 430,
      color: "#BE123C",
    },
  },

  // Arrow 9 -> 10 (Down to Row 4 Right)
  {
    id: "arr-9-10",
    startFrame: F(197.0),
    x: 0,
    y: 0,
    strokes: [
      { d: "M 3080 3310 Q 3150 3520 3080 3700", durationFrames: 30, width: 8, color: "#0F766E" },
      { d: "M 3055 3670 L 3080 3705 L 3104 3670", durationFrames: 10, width: 8, color: "#0F766E" },
    ],
  },

  // 10. Transparency, Open Ledger & Scale of Trust (198s - 217.6s) -> Center (3080, 4080)
  {
    id: "st10-transparency",
    startFrame: F(198.5),
    x: 2700,
    y: 3740,
    fills: [
      { d: "M 160 170 L 580 170 L 580 430 L 160 430 Z", color: "#0F766E", opacity: 0.12 },
    ],
    strokes: [
      // Open Ledger Book
      { d: "M 160 170 L 370 190 L 580 170 L 580 430 L 370 450 L 160 430 Z", durationFrames: 38, width: 8 },
      { d: "M 370 190 L 370 450", durationFrames: 18, width: 7 },
      // Ledger lines
      { d: "M 200 245 L 330 255", durationFrames: 14, width: 6, color: "#475569" },
      { d: "M 200 305 L 330 315", durationFrames: 14, width: 6, color: "#475569" },
      { d: "M 200 365 L 330 375", durationFrames: 14, width: 6, color: "#475569" },
      // Big Green Verified Checkmark on Right Page
      { d: "M 420 315 L 465 360 L 545 255", durationFrames: 28, width: 11, color: "#0F766E" },
    ],
    label: {
      text: "إدارة واضحة وحسابات مُعلنة",
      subtext: "كل جنيه داخل وطالع معروف مكانه لبقاء الثقة",
      x: 380,
      y: 490,
      color: "#0F766E",
    },
  },

  // Arrow 10 -> 11
  {
    id: "arr-10-11",
    startFrame: F(216.5),
    x: 0,
    y: 0,
    strokes: [
      { d: "M 2680 4080 Q 2460 4000 2260 4080", durationFrames: 30, width: 8, color: "#D97706" },
      { d: "M 2292 4055 L 2255 4080 L 2292 4105", durationFrames: 10, width: 8, color: "#D97706" },
    ],
  },

  // 11. Prophetic Hadiths - Interlocking Building & One Body (217.6s - 253.3s) -> Center (1850, 4080)
  {
    id: "st11-hadith",
    startFrame: F(218.5),
    x: 1470,
    y: 3740,
    fills: [
      { d: "M 180 280 L 340 280 L 340 350 L 180 350 Z", color: "#D97706", opacity: 0.25 },
      { d: "M 350 280 L 510 280 L 510 350 L 350 350 Z", color: "#0F766E", opacity: 0.25 },
      { d: "M 265 200 L 425 200 L 425 270 L 265 270 Z", color: "#0F766E", opacity: 0.35 },
    ],
    strokes: [
      // Interlocking Brick Building (كالبنيان يشد بعضه بعضًا)
      { d: "M 180 350 L 180 280 L 340 280 L 340 350 Z", durationFrames: 24, width: 8, color: "#D97706" },
      { d: "M 350 350 L 350 280 L 510 280 L 510 350 Z", durationFrames: 24, width: 8, color: "#0F766E" },
      { d: "M 265 270 L 265 200 L 425 200 L 425 270 Z", durationFrames: 26, width: 8, color: "#0F766E" },
      { d: "M 140 365 L 550 365", durationFrames: 18, width: 8 },
      // Decorative Islamic frame arch above
      { d: "M 160 175 Q 345 95 530 175", durationFrames: 28, width: 7, color: "#D97706" },
    ],
    label: {
      text: "«المُؤْمِنُ لِلْمُؤْمِنِ كَالْبُنْيَانِ يَشُدُّ بَعْضُهُ بَعْضًا»",
      subtext: "«مَثَلُ الْمُؤْمِنِينَ فِي تَوَادِّهِمْ وَتَرَاحُمِهِمْ كَالْجَسَدِ الْوَاحِدِ»",
      x: 360,
      y: 410,
      fontSize: 42,
      color: "#0F766E",
    },
  },

  // Arrow 11 -> 12
  {
    id: "arr-11-12",
    startFrame: F(252.0),
    x: 0,
    y: 0,
    strokes: [
      { d: "M 1450 4080 Q 1240 4000 1030 4080", durationFrames: 30, width: 8, color: "#0F766E" },
      { d: "M 1062 4055 L 1025 4080 L 1062 4105", durationFrames: 10, width: 8, color: "#0F766E" },
    ],
  },

  // 12. United Village Youth & Open Discussion (253.3s - 282s) -> Center (600, 4080)
  {
    id: "st12-unity",
    startFrame: F(254.0),
    x: 220,
    y: 3740,
    fills: [
      { d: "M 380 140 C 380 100, 320 88, 320 132 C 320 172, 380 205, 380 205 C 380 205, 440 172, 440 132 C 440 88, 380 100, 380 140 Z", color: "#BE123C", opacity: 0.35 },
    ],
    strokes: [
      // 4 Cartoon Villagers standing shoulder-to-shoulder hand-in-hand
      { d: "M 170 260 A 30 30 0 1 1 169.9 260", durationFrames: 16, width: 6, color: "#0F766E" },
      { d: "M 170 320 L 170 420", durationFrames: 14, width: 8, color: "#0F766E" },
      { d: "M 310 260 A 30 30 0 1 1 309.9 260", durationFrames: 16, width: 6, color: "#D97706" },
      { d: "M 310 320 L 310 420", durationFrames: 14, width: 8, color: "#D97706" },
      { d: "M 450 260 A 30 30 0 1 1 449.9 260", durationFrames: 16, width: 6, color: "#0284C7" },
      { d: "M 450 320 L 450 420", durationFrames: 14, width: 8, color: "#0284C7" },
      { d: "M 590 260 A 30 30 0 1 1 589.9 260", durationFrames: 16, width: 6, color: "#0F766E" },
      { d: "M 590 320 L 590 420", durationFrames: 14, width: 8, color: "#0F766E" },
      // One continuous joined-hands line connecting everyone!
      { d: "M 120 355 L 640 355", durationFrames: 26, width: 9, color: "#0F766E" },
      // Unifying Heart above them
      { d: "M 380 140 C 380 100, 320 88, 320 132 C 320 172, 380 205, 380 205 C 380 205, 440 172, 440 132 C 440 88, 380 100, 380 140", durationFrames: 28, width: 8, color: "#BE123C" },
    ],
    label: {
      text: "إيد واحدة.. وعلى قلب رجل واحد",
      subtext: "الاقتراح مفتوح للنقاش بمشاركة كل أهل القرية",
      x: 380,
      y: 470,
      color: "#0F766E",
    },
  },
];

const CAMERA_TRACK: CameraKeyframe[] = [
  { frame: F(0), x: 600, y: 740, zoom: 1.04 },
  { frame: F(15.8), x: 600, y: 740, zoom: 1.04 },

  { frame: F(17.8), x: 1850, y: 740, zoom: 1.04 },
  { frame: F(34.2), x: 1850, y: 740, zoom: 1.04 },

  { frame: F(36.2), x: 3080, y: 740, zoom: 1.04 },
  { frame: F(67.0), x: 3080, y: 740, zoom: 1.04 },

  { frame: F(69.2), x: 3080, y: 1840, zoom: 1.02 },
  { frame: F(104.8), x: 3080, y: 1840, zoom: 1.02 },

  { frame: F(106.5), x: 1850, y: 1840, zoom: 1.04 },
  { frame: F(126.2), x: 1850, y: 1840, zoom: 1.04 },

  { frame: F(128.2), x: 600, y: 1840, zoom: 1.04 },
  { frame: F(147.2), x: 600, y: 1840, zoom: 1.04 },

  { frame: F(149.0), x: 600, y: 2960, zoom: 1.04 },
  { frame: F(159.8), x: 600, y: 2960, zoom: 1.04 },

  { frame: F(161.3), x: 1850, y: 2960, zoom: 1.04 },
  { frame: F(177.2), x: 1850, y: 2960, zoom: 1.04 },

  { frame: F(179.0), x: 3080, y: 2960, zoom: 1.04 },
  { frame: F(196.8), x: 3080, y: 2960, zoom: 1.04 },

  { frame: F(198.3), x: 3080, y: 4100, zoom: 1.04 },
  { frame: F(216.2), x: 3080, y: 4100, zoom: 1.04 },

  { frame: F(218.0), x: 1850, y: 4100, zoom: 1.02 },
  { frame: F(251.8), x: 1850, y: 4100, zoom: 1.02 },

  { frame: F(253.8), x: 600, y: 4100, zoom: 1.04 },
  { frame: F(282.0), x: 600, y: 4100, zoom: 1.04 },

  // Grand VideoScribe Zoom-Out Reveal showing ALL 12 interconnected stations!
  { frame: F(292.0), x: 1850, y: 2420, zoom: 0.27 },
  { frame: F(303.5), x: 1850, y: 2420, zoom: 0.27 },
];

const CAPTIONS: CaptionItem[] = [
  { startSec: 0, endSec: 17.6, text: "السلام عليكم يا أهل قرية المصري.. تعالوا نتكلم من القلب عن قريتنا", accentColor: "#0F766E" },
  { startSec: 17.6, endSec: 36.0, text: "اقتراح الأستاذ سامي طلبة بعد خطبة الجمعة: جمعية عزاء وتكافل للقرية كلها", accentColor: "#D97706" },
  { startSec: 36.0, endSec: 69.0, text: "لما تحصل حالة وفاة بعد مرض وعلاج.. القرية كلها تقف سند حقيقي لأهل المتوفى", accentColor: "#BE123C" },
  { startSec: 69.0, endSec: 105.4, text: "جمعية مستقلة لا علاقة لها بالجمعيات الصغيرة.. تضم قرية المصري كلها كعائلة واحدة", accentColor: "#0F766E" },
  { startSec: 106.3, endSec: 127.9, text: "طب بص بقى.. ركّز معايا في الفكرة التانية: جمعية شهرية لتطوير قريتنا!", accentColor: "#D97706" },
  { startSec: 127.9, endSec: 148.8, text: "مثال للنقاش فقط: 100 جنيه شهريًا تتجمع وتصنع مبلغًا محترمًا خلال شهور قليلة", accentColor: "#0284C7" },
  { startSec: 148.8, endSec: 161.0, text: "ننظّف مقابرنا وندخّل لها الكهرباء والأنوار ونحافظ عليها في أفضل صورة", accentColor: "#D97706" },
  { startSec: 161.0, endSec: 178.8, text: "ننظّف شوارعنا ونرصف طرقنا ونهتم بمساجدنا ونوفر احتياجاتها", accentColor: "#0F766E" },
  { startSec: 178.8, endSec: 198.0, text: "نساعد المرضى غير القادرين والأسر المتعسرة ونساهم في تزويج اليتيمات", accentColor: "#BE123C" },
  { startSec: 198.0, endSec: 217.6, text: "إدارة واضحة وحسابات مُعلنة.. كل جنيه معروف دخل فين وخرج فين", accentColor: "#0F766E" },
  { startSec: 217.6, endSec: 237.0, text: "قال ﷺ: «المُؤْمِنُ لِلْمُؤْمِنِ كَالْبُنْيَانِ يَشُدُّ بَعْضُهُ بَعْضًا»", accentColor: "#D97706" },
  { startSec: 237.0, endSec: 253.5, text: "«مَثَلُ الْمُؤْمِنِينَ فِي تَوَادِّهِمْ وَتَرَاحُمِهِمْ كَالْجَسَدِ، إِذَا اشْتَكَى مِنْهُ عُضْوٌ تَدَاعَى لَهُ سَائِرُ الْجَسَدِ»", accentColor: "#0F766E" },
  { startSec: 253.5, endSec: 282.0, text: "قرية المصري عيلة واحدة وإيد واحدة.. والاقتراح مفتوح للنقاش بمشاركة الجميع", accentColor: "#0F766E" },
];

export const QaryatElMasryFull: React.FC = () => {
  return (
    <WhiteboardCanvas
      objects={STATIONS}
      cameraTrack={CAMERA_TRACK}
      captions={CAPTIONS}
      finalBanner={{
        text: "قرية المصري.. إيد واحدة، وقلب واحد، وبيت واحد",
        subtext: "شاركونا آراءكم وأفكاركم في التعليقات",
        startFrame: F(286),
      }}
    />
  );
};
