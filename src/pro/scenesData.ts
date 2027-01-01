export interface HandLine {
  text: string;
  color: string;
  startOffset: number;
  duration: number;
  highlight?: string;
  isHadith?: boolean;
}

export interface ProStation {
  id: string;
  num: string;
  title: string;
  accent: string;
  col: number;
  row: number;
  startSec: number;
  endSec: number;
  sketchDur: number;
  lines: HandLine[];
}

export const WORLD_W = 8400;
export const WORLD_H = 4500;
export const STATION_W = 1860;
export const STATION_H = 1046;
export const COL_X = [240, 2260, 4280, 6300];
export const ROW_Y = [340, 1740, 3140];

export function getStationCenter(st: ProStation): { cx: number; cy: number; x: number; y: number } {
  const x = COL_X[st.col];
  const y = ROW_Y[st.row];
  return { x, y, cx: x + STATION_W / 2, cy: y + STATION_H / 2 };
}

export const PRO_STATIONS: ProStation[] = [
  {
    id: "scene01",
    num: "01",
    title: "قرية المصري.. إيد واحدة، وقلب واحد",
    accent: "#1B6B4A",
    col: 3,
    row: 0,
    startSec: 0.0,
    endSec: 17.6,
    sketchDur: 5.5,
    lines: [
      { text: "السلام عليكم يا أهل قرية المصري", color: "#1B6B4A", startOffset: 6.2, duration: 2.8, highlight: "قرية المصري" },
      { text: "تعالوا النهارده نتكلم من القلب عن قريتنا", color: "#1F2421", startOffset: 9.5, duration: 3.0 },
      { text: "إيد واحدة.. وقلب واحد.. وبيت واحد", color: "#B87D14", startOffset: 13.0, duration: 3.2, highlight: "إيد واحدة" },
    ],
  },
  {
    id: "scene02",
    num: "02",
    title: "اقتراح الأستاذ سامي طُلبة بعد خطبة الجمعة",
    accent: "#2B5B84",
    col: 2,
    row: 0,
    startSec: 17.6,
    endSec: 36.0,
    sketchDur: 5.5,
    lines: [
      { text: "بعد خطبة الجمعة طرح الأستاذ سامي طُلبة", color: "#2B5B84", startOffset: 7.0, duration: 3.2, highlight: "الأستاذ سامي طُلبة" },
      { text: "فكرة عظيمة لتعزيز روح التعاون في القرية", color: "#1F2421", startOffset: 10.8, duration: 3.2 },
      { text: "تأسيس جمعية تكافل شاملة لكل أهل القرية", color: "#1B6B4A", startOffset: 14.4, duration: 3.0, highlight: "جمعية تكافل" },
    ],
  },
  {
    id: "scene03",
    num: "03",
    title: "الوقوف بجانب بعض في المياتم والشدائد",
    accent: "#1B6B4A",
    col: 1,
    row: 0,
    startSec: 36.0,
    endSec: 69.0,
    sketchDur: 6.0,
    lines: [
      { text: "جمعية مخصصة لحالات الوفاة والمياتم", color: "#1B6B4A", startOffset: 7.5, duration: 3.5, highlight: "المياتم والوفاة" },
      { text: "نخفف العبء المادي والنفسي عن أهل المتوفى", color: "#1F2421", startOffset: 12.5, duration: 4.0 },
      { text: "عشان محدش يشيل همّه لوحده وقت الشدة", color: "#B84A39", startOffset: 18.0, duration: 4.0, highlight: "وقت الشدة" },
      { text: "الكل واقف في ضهر بعضه بمحبة ورحمة", color: "#2B5B84", startOffset: 24.0, duration: 4.0 },
    ],
  },
  {
    id: "scene04",
    num: "04",
    title: "جمعية واحدة مستقلة لكل عائلات القرية",
    accent: "#B87D14",
    col: 0,
    row: 0,
    startSec: 69.0,
    endSec: 106.0,
    sketchDur: 6.0,
    lines: [
      { text: "مستقلة تمامًا عن جمعيات العائلات الصغيرة", color: "#B87D14", startOffset: 7.5, duration: 4.0, highlight: "مستقلة تمامًا" },
      { text: "كل عيلة تحتفظ بجمعيتها الخاصة عادي جدًا", color: "#1F2421", startOffset: 13.5, duration: 4.0 },
      { text: "لكن دي مظلة واحدة بتجمع القرية كلها", color: "#1B6B4A", startOffset: 19.5, duration: 4.0, highlight: "القرية كلها" },
      { text: "رمز حقيقي إننا فعلًا عيلة واحدة كبيرة", color: "#2B5B84", startOffset: 26.0, duration: 4.5 },
    ],
  },
  {
    id: "scene05",
    num: "05",
    title: "طب بص بقى.. ركّز معايا في الفكرة التانية!",
    accent: "#1B6B4A",
    col: 0,
    row: 1,
    startSec: 106.0,
    endSec: 148.8,
    sketchDur: 6.0,
    lines: [
      { text: "إيه رأيكم نوسّع الفكرة لصندوق تكافل شهري؟", color: "#1B6B4A", startOffset: 7.5, duration: 4.0, highlight: "صندوق تكافل" },
      { text: "مبلغ بسيط جدًا في متناول الجميع", color: "#1F2421", startOffset: 14.0, duration: 4.0 },
      { text: "مثال للنقاش فقط: 100 جنيه شهريًا", color: "#B87D14", startOffset: 21.0, duration: 4.5, highlight: "100 جنيه" },
      { text: "القليل من كل بيت يعمل فرق ضخم لبلدنا", color: "#2B5B84", startOffset: 29.0, duration: 4.5 },
      { text: "الرقم ده مجرد مثال.. والقرار ليكم كلكم", color: "#B84A39", startOffset: 35.5, duration: 4.5 },
    ],
  },
  {
    id: "scene06",
    num: "06",
    title: "نظافة المقابر وإنارتها بعمدان الكهرباء",
    accent: "#B87D14",
    col: 1,
    row: 1,
    startSec: 148.8,
    endSec: 161.0,
    sketchDur: 4.5,
    lines: [
      { text: "تنظيف وتجميل مقابر القرية باستمرار", color: "#1B6B4A", startOffset: 5.5, duration: 2.8, highlight: "مقابر القرية" },
      { text: "تركيب عمدان إنارة وكهرباء تليق بأمواتنا", color: "#B87D14", startOffset: 8.6, duration: 2.8, highlight: "عمدان إنارة" },
    ],
  },
  {
    id: "scene07",
    num: "07",
    title: "نظافة الشوارع والاهتمام بالمساجد",
    accent: "#1B6B4A",
    col: 2,
    row: 1,
    startSec: 161.0,
    endSec: 178.8,
    sketchDur: 5.2,
    lines: [
      { text: "نظافة ورصف شوارع قريتنا وتجميلها", color: "#1B6B4A", startOffset: 6.2, duration: 3.4, highlight: "شوارع قريتنا" },
      { text: "صيانة وعمارة مساجد القرية وبيوت الله", color: "#2B5B84", startOffset: 10.2, duration: 3.4, highlight: "بيوت الله" },
      { text: "قريتنا تستاهل تبقى أنظف وأجمل مكان", color: "#B87D14", startOffset: 14.0, duration: 3.0 },
    ],
  },
  {
    id: "scene08",
    num: "08",
    title: "مساعدة المرضى والأسر وتجهيز الأيتام",
    accent: "#B84A39",
    col: 3,
    row: 1,
    startSec: 178.8,
    endSec: 198.0,
    sketchDur: 5.5,
    lines: [
      { text: "الوقوف بجانب المرضى وتوفير العلاج", color: "#1B6B4A", startOffset: 6.5, duration: 3.4, highlight: "المرضى" },
      { text: "دعم الأسر المتعففة والمحتاجة في سرّية", color: "#2B5B84", startOffset: 10.5, duration: 3.4, highlight: "الأسر المتعففة" },
      { text: "المساهمة في زواج وتجهيز الأيتام والشباب", color: "#B84A39", startOffset: 14.5, duration: 3.5, highlight: "الأيتام" },
    ],
  },
  {
    id: "scene09",
    num: "09",
    title: "الشفافية الكاملة والأمانة المالية",
    accent: "#2B5B84",
    col: 3,
    row: 2,
    startSec: 198.0,
    endSec: 217.6,
    sketchDur: 5.5,
    lines: [
      { text: "لجنة أمينة وموثوقة من أبناء القرية", color: "#2B5B84", startOffset: 6.5, duration: 3.5, highlight: "لجنة أمينة" },
      { text: "إعلان كل جنيه دخل وكل جنيه اتصرف", color: "#1B6B4A", startOffset: 10.8, duration: 3.5, highlight: "شفافية كاملة" },
      { text: "الثقة والوضوح هما أساس نجاح أي خير", color: "#B87D14", startOffset: 15.0, duration: 3.5 },
    ],
  },
  {
    id: "scene10",
    num: "10",
    title: "هَدْيُ النَّبِيِّ ﷺ فِي التَّكَافُلِ وَالْأُخُوَّةِ",
    accent: "#1B6B4A",
    col: 2,
    row: 2,
    startSec: 217.6,
    endSec: 253.3,
    sketchDur: 5.5,
    lines: [
      {
        text: "«المُؤْمِنُ لِلْمُؤْمِنِ كَالْبُنْيَانِ يَشُدُّ بَعْضُهُ بَعْضًا»",
        color: "#1B6B4A",
        startOffset: 7.5,
        duration: 5.5,
        highlight: "كَالْبُنْيَانِ",
        isHadith: true,
      },
      {
        text: "«مَثَلُ الْمُؤْمِنِينَ فِي تَوَادِّهِمْ وَتَرَاحُمِهِمْ وَتَعَاطُفِهِمْ",
        color: "#1F2421",
        startOffset: 15.0,
        duration: 5.5,
        isHadith: true,
      },
      {
        text: "مَثَلُ الْجَسَدِ، إِذَا اشْتَكَى مِنْهُ عُضْوٌ",
        color: "#B87D14",
        startOffset: 21.0,
        duration: 5.0,
        highlight: "الْجَسَدِ",
        isHadith: true,
      },
      {
        text: "تَدَاعَى لَهُ سَائِرُ الْجَسَدِ بِالسَّهَرِ وَالْحُمَّى»",
        color: "#1B6B4A",
        startOffset: 26.5,
        duration: 5.5,
        isHadith: true,
      },
    ],
  },
  {
    id: "scene11",
    num: "11",
    title: "باب النقاش مفتوح لكل أهل القرية",
    accent: "#2B5B84",
    col: 1,
    row: 2,
    startSec: 253.3,
    endSec: 276.0,
    sketchDur: 5.2,
    lines: [
      { text: "شاركونا آراءكم ومقترحاتكم في التعليقات", color: "#2B5B84", startOffset: 6.2, duration: 4.0, highlight: "آراءكم" },
      { text: "شباب وكبار القرية.. كل فكرة بتفرق", color: "#1B6B4A", startOffset: 11.2, duration: 4.0 },
      { text: "مع بعض نقدر نبدأ خطوة خير حقيقية", color: "#B87D14", startOffset: 16.2, duration: 4.2, highlight: "خطوة خير" },
    ],
  },
  {
    id: "scene12",
    num: "12",
    title: "اللَّهُمَّ بَارِكْ فِي قَرْيَةِ الْمَصْرِي وَأَهْلِهَا",
    accent: "#1B6B4A",
    col: 0,
    row: 2,
    startSec: 276.0,
    endSec: 287.0,
    sketchDur: 4.5,
    lines: [
      { text: "قرية المصري.. إيد واحدة، وقلب واحد", color: "#1B6B4A", startOffset: 5.2, duration: 2.8, highlight: "إيد واحدة" },
      { text: "اللهم اجمع شملنا وبارك في قريتنا وأهلها", color: "#B87D14", startOffset: 8.2, duration: 2.5 },
    ],
  },
];
