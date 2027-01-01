export interface V2Caption {
  text: string;
  color: string;
  startSec: number;
  durSec: number;
  isHadith?: boolean;
  yOffset?: number;
}

export interface V2Node {
  id: string;
  assetId: string;
  x: number;
  y: number;
  w: number;
  h: number;
  camStartSec: number;
  drawStartSec: number;
  drawDurSec: number;
  redCrossStartSec?: number;
  captions: V2Caption[];
  camZoom?: number;
  camOffsetY?: number;
  connectFromPrev?: boolean;
}

export const WORLD_W = 8200;
export const WORLD_H = 4600;

export const V2_NODES: V2Node[] = [
  {
    id: "n01",
    assetId: "scene01",
    x: 6180, y: 260, w: 1280, h: 720,
    camStartSec: 0.0,
    drawStartSec: 0.3,
    drawDurSec: 11.2,
    connectFromPrev: false,
    captions: [
      { text: "أهل قرية المصري الطيبين.. إيد واحدة", color: "#1B6B4A", startSec: 12.0, durSec: 3.6 },
    ],
  },
  {
    id: "n02",
    assetId: "scene02",
    x: 4220, y: 260, w: 1280, h: 720,
    camStartSec: 18.4,
    drawStartSec: 19.5,
    drawDurSec: 8.5,
    connectFromPrev: true,
    captions: [
      { text: "الأستاذ سامي طُلبة — بعد خطبة الجمعة", color: "#2B5B84", startSec: 28.4, durSec: 3.8 },
    ],
  },
  {
    id: "n03",
    assetId: "scene03",
    x: 2260, y: 260, w: 1280, h: 720,
    camStartSec: 36.0,
    drawStartSec: 37.1,
    drawDurSec: 15.0,
    connectFromPrev: true,
    captions: [
      { text: "سند حقيقي في المياتم والشدائد", color: "#1B6B4A", startSec: 53.0, durSec: 4.5 },
      { text: "محدش يشيل همّه لوحده", color: "#B84A39", startSec: 62.0, durSec: 4.0, yOffset: 82 },
    ],
  },
  {
    id: "n04",
    assetId: "scene04",
    x: 300, y: 260, w: 1280, h: 720,
    camStartSec: 75.0,
    drawStartSec: 76.2,
    drawDurSec: 14.0,
    connectFromPrev: true,
    captions: [
      { text: "جمعية مستقلة لكل عائلات القرية", color: "#B87D14", startSec: 91.0, durSec: 4.8 },
      { text: "قرية المصري كلها عيلة واحدة", color: "#1B6B4A", startSec: 97.5, durSec: 4.5, yOffset: 82 },
    ],
  },
  {
    id: "n05",
    assetId: "scene05",
    x: 300, y: 1560, w: 1240, h: 700,
    camStartSec: 105.5,
    drawStartSec: 106.7,
    drawDurSec: 15.0,
    connectFromPrev: true,
    captions: [
      { text: "صندوق تكافل شهري للقرية", color: "#1B6B4A", startSec: 122.5, durSec: 4.0 },
      { text: "مثال للنقاش فقط: 100 جنيه شهريًا", color: "#B87D14", startSec: 128.0, durSec: 4.5, yOffset: 82 },
    ],
  },
  {
    id: "n05b",
    assetId: "el_cigs",
    x: 2050, y: 1580, w: 640, h: 640,
    camStartSec: 133.5,
    drawStartSec: 134.5,
    drawDurSec: 3.4,
    redCrossStartSec: 138.1,
    connectFromPrev: true,
    camZoom: 1.18,
    captions: [
      { text: "تمن علبة سجاير = خير كبير لبلدنا!", color: "#B84A39", startSec: 139.8, durSec: 4.2 },
    ],
  },
  {
    id: "n06",
    assetId: "scene06",
    x: 3250, y: 1560, w: 1280, h: 720,
    camStartSec: 148.4,
    drawStartSec: 149.4,
    drawDurSec: 7.2,
    connectFromPrev: true,
    captions: [
      { text: "نظافة المقابر وعمدان الإنارة", color: "#B87D14", startSec: 156.8, durSec: 3.4 },
    ],
  },
  {
    id: "n07",
    assetId: "scene07",
    x: 5180, y: 1560, w: 1280, h: 720,
    camStartSec: 161.0,
    drawStartSec: 162.0,
    drawDurSec: 7.0,
    connectFromPrev: true,
    captions: [
      { text: "نظافة الشوارع وعمارة المساجد", color: "#1B6B4A", startSec: 169.3, durSec: 3.2 },
    ],
  },
  {
    id: "n08a",
    assetId: "el_patient",
    x: 7020, y: 1560, w: 460, h: 525,
    camStartSec: 173.0,
    drawStartSec: 173.8,
    drawDurSec: 2.6,
    connectFromPrev: true,
    camZoom: 1.12,
    captions: [
      { text: "مساعدة المريض", color: "#1B6B4A", startSec: 176.5, durSec: 1.2 },
    ],
  },
  {
    id: "n08b",
    assetId: "el_family",
    x: 6500, y: 2420, w: 460, h: 525,
    camStartSec: 177.8,
    drawStartSec: 178.4,
    drawDurSec: 2.6,
    connectFromPrev: true,
    camZoom: 1.12,
    captions: [
      { text: "دعم الأسرة المتعسرة", color: "#2B5B84", startSec: 181.1, durSec: 1.4 },
    ],
  },
  {
    id: "n08c",
    assetId: "el_orphans",
    x: 5900, y: 2420, w: 460, h: 525,
    camStartSec: 182.6,
    drawStartSec: 183.3,
    drawDurSec: 4.5,
    connectFromPrev: true,
    camZoom: 1.12,
    captions: [
      { text: "تزويج اليتيمات", color: "#B84A39", startSec: 188.0, durSec: 2.8 },
    ],
  },
  {
    id: "n09",
    assetId: "scene09",
    x: 4220, y: 2680, w: 1240, h: 700,
    camStartSec: 202.0,
    drawStartSec: 203.1,
    drawDurSec: 8.5,
    connectFromPrev: true,
    captions: [
      { text: "شفافية كاملة.. كل جنيه معلن", color: "#2B5B84", startSec: 212.0, durSec: 4.2 },
    ],
  },
  {
    id: "n10a",
    assetId: "el_building",
    x: 3180, y: 2660, w: 580, h: 616,
    camStartSec: 217.6,
    drawStartSec: 218.8,
    drawDurSec: 9.5,
    connectFromPrev: true,
    camZoom: 1.02,
    camOffsetY: 95,
    captions: [
      {
        text: "«المُؤْمِنُ لِلْمُؤْمِنِ كَالْبُنْيَانِ يَشُدُّ بَعْضُهُ بَعْضًا»",
        color: "#1B6B4A",
        startSec: 230.8,
        durSec: 6.5,
        isHadith: true,
      },
    ],
  },
  {
    id: "n10b",
    assetId: "el_heart",
    x: 2180, y: 2660, w: 580, h: 616,
    camStartSec: 238.0,
    drawStartSec: 239.0,
    drawDurSec: 4.2,
    connectFromPrev: true,
    camZoom: 1.02,
    camOffsetY: 115,
    captions: [
      {
        text: "«مَثَلُ الْمُؤْمِنِينَ فِي تَوَادِّهِمْ وَتَرَاحُمِهِمْ وَتَعَاطُفِهِمْ مَثَلُ الْجَسَدِ،",
        color: "#1F2421",
        startSec: 243.4,
        durSec: 4.8,
        isHadith: true,
      },
      {
        text: "إِذَا اشْتَكَى مِنْهُ عُضْوٌ تَدَاعَى لَهُ سَائِرُ الْجَسَدِ بِالسَّهَرِ وَالْحُمَّى»",
        color: "#B87D14",
        startSec: 248.4,
        durSec: 4.6,
        isHadith: true,
        yOffset: 76,
      },
    ],
  },
  {
    id: "n11",
    assetId: "scene11",
    x: 520, y: 2680, w: 1240, h: 700,
    camStartSec: 253.5,
    drawStartSec: 254.6,
    drawDurSec: 11.5,
    connectFromPrev: true,
    captions: [
      { text: "إيد واحدة في الفرح والشدة", color: "#1B6B4A", startSec: 266.8, durSec: 4.5 },
    ],
  },
  {
    id: "n12",
    assetId: "scene12",
    x: 3480, y: 3680, w: 1180, h: 664,
    camStartSec: 275.5,
    drawStartSec: 276.6,
    drawDurSec: 6.2,
    connectFromPrev: true,
    captions: [
      { text: "باب النقاش مفتوح لكل أهل القرية", color: "#2B5B84", startSec: 283.0, durSec: 3.4 },
    ],
  },
];
