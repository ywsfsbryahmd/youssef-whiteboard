export interface TimedLine {
  text: string;
  color: string;
  startSec: number;
  endSec: number;
  fontSize?: number;
  weight?: number;
  underline?: boolean;
  isHadith?: boolean;
}

export interface V4Node {
  id: string;
  assetId: string;
  pill: string;
  variant?: "card" | "mini" | "scroll";
  x: number;
  y: number;
  w: number;
  h: number;
  artH: number;
  camStartSec: number;
  drawStartSec: number;
  drawDurSec: number;
  camZoom: number;
  camOffsetY?: number;
  redCrossStartSec?: number;
  arrowFrom?: "hub" | "prev";
  lines: TimedLine[];
}

// Compact 4:5 Portrait Off-White Parchment Board (2x of 1080x1350 -> 0.50 scale fills full screen!)
export const BOARD_W = 2160;
export const BOARD_H = 2700;
export const HUB_CX = 1080;
export const HUB_CY = 1190;
export const HUB_RX = 265;
export const HUB_RY = 118;

// Center Greeting written right under "قرية المصري" at the very start (0.5s -> 4.3s)!
export const CENTER_GREETING: TimedLine = {
  text: "السَّلَامُ عَلَيْكُمْ يَا أَهْلَ قَرْيَةِ الْمِصْرِي",
  color: "#14532D",
  startSec: 0.5,
  endSec: 4.3,
  fontSize: 36,
  weight: 800,
  underline: true,
};

// Closing Du'a written cleanly in the center right under the greeting after full-board Zoom-Out!
export const CENTER_CLOSING: TimedLine = {
  text: "اللَّهُمَّ بَارِكْ فِي قَرْيَةِ الْمِصْرِي وَأَهْلِهَا",
  color: "#9A6708",
  startSec: 292.4,
  endSec: 298.6,
  fontSize: 34,
  weight: 800,
};

export const V4_NODES: V4Node[] = [
  // === ROW 1 (Top: Greeting + Prof. Sami Tolba + Bereavement Solidarity) ===
  {
    id: "n01",
    assetId: "scene01",
    pill: "أهل قرية المصري",
    variant: "card",
    x: 1410, y: 245, w: 675, h: 425, artH: 235,
    camStartSec: 4.6,
    drawStartSec: 5.4,
    drawDurSec: 6.0,
    camZoom: 1.50,
    camOffsetY: 10,
    arrowFrom: "hub",
    lines: [
      { text: "أهلنا الطيبين.. إيد واحدة في الحلوة والمُرة", color: "#14532D", startSec: 11.6, endSec: 14.8, fontSize: 28, weight: 800, underline: true },
      { text: "روح التعاون والأخوة بين كل أهل القرية", color: "#111827", startSec: 15.0, endSec: 18.0, fontSize: 26, weight: 700 },
    ],
  },
  {
    id: "n02",
    assetId: "scene02",
    pill: "الأستاذ سامي طُلبة",
    variant: "card",
    x: 742, y: 245, w: 635, h: 425, artH: 235,
    camStartSec: 18.4,
    drawStartSec: 19.4,
    drawDurSec: 7.6,
    camZoom: 1.54,
    camOffsetY: 10,
    arrowFrom: "prev",
    lines: [
      { text: "مقترح جميل بعد خطبة الجمعة", color: "#1D4ED8", startSec: 27.3, endSec: 30.2, fontSize: 30, weight: 800, underline: true },
      { text: "تأسيس جمعية مستقلة للمياتم والوفاة", color: "#111827", startSec: 30.5, endSec: 33.4, fontSize: 26, weight: 700 },
      { text: "فكرة عملية تلمّ شمل القرية كلها", color: "#14532D", startSec: 33.6, endSec: 35.7, fontSize: 25, weight: 700 },
    ],
  },
  {
    id: "n03",
    assetId: "scene03",
    pill: "سند وقت الشدة",
    variant: "card",
    x: 75, y: 245, w: 635, h: 425, artH: 235,
    camStartSec: 36.0,
    drawStartSec: 37.2,
    drawDurSec: 14.5,
    camZoom: 1.54,
    camOffsetY: 12,
    arrowFrom: "prev",
    lines: [
      { text: "الوقوف بجانب الأسر في المياتم والوفاة", color: "#14532D", startSec: 52.2, endSec: 58.0, fontSize: 28, weight: 800, underline: true },
      { text: "تخفيف العبء بعد رحلة المرض والعلاج", color: "#111827", startSec: 58.5, endSec: 65.5, fontSize: 26, weight: 700 },
      { text: "محدش يشيل همّ المصاب لوحده أبدًا", color: "#DC2626", startSec: 66.0, endSec: 73.8, fontSize: 26, weight: 800 },
    ],
  },

  // === ROW 2 (Upper Sides around Hub: All-Village Association + Monthly Fund + Cigs) ===
  {
    id: "n04",
    assetId: "scene04",
    pill: "جمعية للقرية كلها",
    variant: "card",
    x: 75, y: 720, w: 645, h: 420, artH: 230,
    camStartSec: 75.0,
    drawStartSec: 76.2,
    drawDurSec: 13.8,
    camZoom: 1.52,
    camOffsetY: 12,
    arrowFrom: "prev",
    lines: [
      { text: "جمعية مستقلة عن العائلات والأسماء", color: "#9A6708", startSec: 90.5, endSec: 95.6, fontSize: 28, weight: 800, underline: true },
      { text: "قرية المصري كلها عيلة واحدة وبيت واحد", color: "#14532D", startSec: 96.0, endSec: 101.2, fontSize: 26, weight: 700 },
      { text: "الكل يشارك بقلب صافي ونية صادقة", color: "#111827", startSec: 101.5, endSec: 104.8, fontSize: 25, weight: 700 },
    ],
  },
  {
    id: "n05",
    assetId: "scene05",
    pill: "صندوق التكافل الشهري",
    variant: "card",
    x: 1440, y: 720, w: 645, h: 420, artH: 230,
    camStartSec: 105.5,
    drawStartSec: 106.8,
    drawDurSec: 13.5,
    camZoom: 1.52,
    camOffsetY: 12,
    arrowFrom: "hub",
    lines: [
      { text: "جمعية شهرية لخدمة مشاريع القرية", color: "#14532D", startSec: 120.8, endSec: 125.0, fontSize: 28, weight: 800, underline: true },
      { text: "مثال للنقاش فقط: 100 جنيه شهريًا", color: "#9A6708", startSec: 125.4, endSec: 129.6, fontSize: 27, weight: 800 },
      { text: "مبلغ بسيط يجمع أثر كبير جدًا", color: "#111827", startSec: 129.9, endSec: 133.0, fontSize: 25, weight: 700 },
    ],
  },
  {
    id: "n05b",
    assetId: "el_cigs",
    pill: "تمن علبة سجاير!",
    variant: "card",
    x: 1485, y: 1180, w: 600, h: 370, artH: 195,
    camStartSec: 133.5,
    drawStartSec: 134.5,
    drawDurSec: 3.6,
    redCrossStartSec: 138.3,
    camZoom: 1.62,
    camOffsetY: 12,
    arrowFrom: "prev",
    lines: [
      { text: "قيمة علبة سجاير واحدة في الشهر", color: "#DC2626", startSec: 140.0, endSec: 143.6, fontSize: 27, weight: 800, underline: true },
      { text: "تتحول لصدقة جارية وخير لبلدنا", color: "#14532D", startSec: 143.9, endSec: 147.8, fontSize: 26, weight: 700 },
    ],
  },

  // === ROW 3 (Left of Hub & Below: Cemeteries + Streets/Mosques) ===
  {
    id: "n06",
    assetId: "scene06",
    pill: "المقابر والإنارة",
    variant: "card",
    x: 75, y: 1180, w: 600, h: 370, artH: 195,
    camStartSec: 148.4,
    drawStartSec: 149.4,
    drawDurSec: 6.2,
    camZoom: 1.62,
    camOffsetY: 12,
    arrowFrom: "hub",
    lines: [
      { text: "نظافة المقابر وتأمينها بالكامل", color: "#14532D", startSec: 155.9, endSec: 158.2, fontSize: 27, weight: 800, underline: true },
      { text: "وإنارتها بعمدان الكهرباء ليلًا", color: "#9A6708", startSec: 158.4, endSec: 160.6, fontSize: 26, weight: 700 },
    ],
  },
  {
    id: "n07",
    assetId: "scene07",
    pill: "الشوارع والمساجد",
    variant: "card",
    x: 75, y: 1590, w: 650, h: 390, artH: 205,
    camStartSec: 161.0,
    drawStartSec: 162.0,
    drawDurSec: 6.0,
    camZoom: 1.54,
    camOffsetY: 12,
    arrowFrom: "prev",
    lines: [
      { text: "نظافة الشوارع وتمهيدها ورصفها", color: "#14532D", startSec: 168.3, endSec: 170.4, fontSize: 27, weight: 800, underline: true },
      { text: "صيانة والاهتمام بمساجد القرية", color: "#1D4ED8", startSec: 170.6, endSec: 172.7, fontSize: 26, weight: 700 },
    ],
  },

  // === ROW 3 RIGHT (Grouped 3-Mini-Card Strip: مظاهر الخير والتكافل — ZERO pill overlap!) ===
  {
    id: "n08a",
    assetId: "el_patient",
    pill: "مساعدة المريض",
    variant: "mini",
    x: 1690, y: 1642, w: 380, h: 336, artH: 205,
    camStartSec: 173.0,
    drawStartSec: 173.6,
    drawDurSec: 2.4,
    camZoom: 2.05,
    camOffsetY: 8,
    arrowFrom: "hub",
    lines: [
      { text: "دعم العلاج والمريض", color: "#14532D", startSec: 176.1, endSec: 177.6, fontSize: 25, weight: 800, underline: true },
    ],
  },
  {
    id: "n08b",
    assetId: "el_family",
    pill: "الأسرة المتعسرة",
    variant: "mini",
    x: 1280, y: 1642, w: 380, h: 336, artH: 205,
    camStartSec: 177.8,
    drawStartSec: 178.4,
    drawDurSec: 2.4,
    camZoom: 2.05,
    camOffsetY: 8,
    arrowFrom: "prev",
    lines: [
      { text: "سند الأسرة المحتاجة", color: "#1D4ED8", startSec: 180.9, endSec: 182.4, fontSize: 25, weight: 800, underline: true },
    ],
  },
  {
    id: "n08c",
    assetId: "el_orphans",
    pill: "تزويج اليتيمات",
    variant: "mini",
    x: 870, y: 1642, w: 380, h: 336, artH: 205,
    camStartSec: 182.6,
    drawStartSec: 183.4,
    drawDurSec: 4.8,
    camZoom: 1.98,
    camOffsetY: 12,
    arrowFrom: "prev",
    lines: [
      { text: "فرحة وتجهيز اليتيمات", color: "#DC2626", startSec: 188.5, endSec: 192.2, fontSize: 25, weight: 800, underline: true },
      { text: "خير ملموس على أرض الواقع", color: "#14532D", startSec: 192.6, endSec: 196.4, fontSize: 22, weight: 700 },
    ],
  },

  // === ROW 4 (Transparency + Two Authentic Hadith Scrolls) ===
  {
    id: "n09",
    assetId: "scene09",
    pill: "الشفافية الكاملة",
    variant: "card",
    x: 1455, y: 2030, w: 630, h: 375, artH: 195,
    camStartSec: 202.0,
    drawStartSec: 203.2,
    drawDurSec: 7.4,
    camZoom: 1.56,
    camOffsetY: 12,
    arrowFrom: "prev",
    lines: [
      { text: "حسابات معلنة وشفافية كاملة", color: "#1D4ED8", startSec: 210.9, endSec: 214.0, fontSize: 28, weight: 800, underline: true },
      { text: "كل جنيه معروف دخل وراح فين", color: "#14532D", startSec: 214.3, endSec: 217.2, fontSize: 26, weight: 700 },
    ],
  },
  {
    id: "n10a",
    assetId: "el_building",
    pill: "قال ﷺ — البنيان المرصوص",
    variant: "scroll",
    x: 755, y: 2030, w: 660, h: 375, artH: 175,
    camStartSec: 217.6,
    drawStartSec: 218.8,
    drawDurSec: 9.8,
    camZoom: 1.52,
    camOffsetY: 16,
    arrowFrom: "prev",
    lines: [
      { text: "«المُؤْمِنُ لِلْمُؤْمِنِ كَالْبُنْيَانِ", color: "#14532D", startSec: 229.8, endSec: 233.6, fontSize: 33, weight: 700, isHadith: true },
      { text: "يَشُدُّ بَعْضُهُ بَعْضًا»", color: "#9A6708", startSec: 233.8, endSec: 237.6, fontSize: 33, weight: 700, isHadith: true },
    ],
  },
  {
    id: "n10b",
    assetId: "el_heart",
    pill: "قال ﷺ — الجسد الواحد",
    variant: "scroll",
    x: 75, y: 2030, w: 645, h: 375, artH: 160,
    camStartSec: 238.0,
    drawStartSec: 238.8,
    drawDurSec: 2.1,
    camZoom: 1.54,
    camOffsetY: 18,
    arrowFrom: "prev",
    lines: [
      { text: "«مَثَلُ الْمُؤْمِنِينَ فِي تَوَادِّهِمْ وَتَرَاحُمِهِمْ", color: "#111827", startSec: 241.0, endSec: 244.8, fontSize: 28, weight: 700, isHadith: true },
      { text: "وَتَعَاطُفِهِمْ كَمَثَلِ الْجَسَدِ، إِذَا اشْتَكَى مِنْهُ عُضْوٌ", color: "#14532D", startSec: 245.0, endSec: 249.0, fontSize: 27, weight: 700, isHadith: true },
      { text: "تَدَاعَى لَهُ سَائِرُ الْجَسَدِ بِالسَّهَرِ وَالْحُمَّى»", color: "#9A6708", startSec: 249.2, endSec: 253.2, fontSize: 27, weight: 700, isHadith: true },
    ],
  },

  // === ROW 5 (Clean Bottom Row with Generous Margin inside Border!) ===
  {
    id: "n11",
    assetId: "scene11",
    pill: "معًا في الفرح والشدة",
    variant: "card",
    x: 75, y: 2440, w: 960, h: 195, artH: 145,
    camStartSec: 253.5,
    drawStartSec: 254.6,
    drawDurSec: 10.5,
    camZoom: 1.48,
    camOffsetY: -8,
    arrowFrom: "prev",
    lines: [
      { text: "إيد واحدة في الفرح والشدة", color: "#14532D", startSec: 265.5, endSec: 270.0, fontSize: 28, weight: 800, underline: true },
      { text: "قرية فيها المحبة والترابط والسند", color: "#111827", startSec: 270.4, endSec: 274.8, fontSize: 26, weight: 700 },
    ],
  },
  {
    id: "n12",
    assetId: "scene12",
    pill: "باب النقاش مفتوح",
    variant: "card",
    x: 1125, y: 2440, w: 960, h: 195, artH: 145,
    camStartSec: 275.5,
    drawStartSec: 276.5,
    drawDurSec: 5.5,
    camZoom: 1.48,
    camOffsetY: -8,
    arrowFrom: "prev",
    lines: [
      { text: "باب النقاش مفتوح لكل أهل القرية", color: "#1D4ED8", startSec: 282.2, endSec: 284.6, fontSize: 27, weight: 800, underline: true },
      { text: "رأيكم واقتراحاتكم تصنع الفرق", color: "#14532D", startSec: 284.8, endSec: 286.9, fontSize: 25, weight: 700 },
    ],
  },
];
