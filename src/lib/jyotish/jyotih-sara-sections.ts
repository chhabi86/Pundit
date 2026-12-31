/** Section tags for the Jyotih Sara page index. Pages are PDF pages in jyotih-sara-pages.json. */
export const BOOK_SECTIONS = {
  friendship: [170],
  exaltation: [322, 323, 338],
  dignityStates: [356, 361],
  bhavaPhala: [330, 331],
  aspects: [360],
  dashaPhala: {
    surya: [362],
    chandra: [362],
    mangal: [362, 363],
    rahu: [363],
    guru: [363],
    shani: [363, 364],
    budha: [364],
    ketu: [364],
    shukra: [364, 365],
  },
} as const;

export const DASHA_PHALA: Record<string, { page: number; en: string; ne: string }> = {
  surya: { page: 362, en: "living away from one's people, worry, fear of illness and theft, and loss of stored wealth", ne: "देशान्तर बास, आफ्ना मानिससँग वियोग, चिन्ता, रोग र चोरको भय, र सञ्चित धनको नाश" },
  chandra: { page: 362, en: "gain of wealth and vehicles, success over opponents, and good food and rest", ne: "धन र वाहनको लाभ, शत्रुमाथि विजय, र उत्तम भोजन तथा विश्राम" },
  mangal: { page: 363, en: "pressure from authority, theft or fire, bodily illness, worry, and hardship", ne: "राजा, चोर र अग्निको पीडा, शरीरको रोग, चिन्ता र कष्ट" },
  rahu: { page: 363, en: "low spirits, worry, illness, hardship, and shortage of means", ne: "दीनता, चिन्ता, रोग, कष्ट र अभाव" },
  guru: { page: 363, en: "a position of responsibility, a steadier mind, growth in dharma, health, clear judgment, and more wealth and grain", ne: "राज्याधिकार, चित्त स्वस्थ, धर्ममा वृद्धि, आरोग्य, असल विचार, र धनधान्यको वृद्धि" },
  shani: { page: 364, en: "disputes, restraint, loss of money, and strain with friends and relatives", ne: "विवाद, बन्धन, धनहानि, र मित्र तथा आफन्तसँग कलह" },
  budha: { page: 364, en: "comfort, pleasant company, and gain of gold, gems, wealth, and grain", ne: "सुख, प्रियजनको साथ, र सुवर्ण, रत्न, धन तथा धान्यको प्राप्ति" },
  ketu: { page: 364, en: "separation from a spouse, bodily strain, loss of money, illness, family quarrels, and life away from home", ne: "स्त्रीवियोग, शरीरको दुःख, द्रव्यहानि, रोग, बन्धुकलह र विदेशवास" },
  shukra: { page: 365, en: "comfort at home, health, happiness of children and family, and gain of wealth", ne: "घरको सुख, आरोग्य, सन्तान र परिवारको सुख, र धनको प्राप्ति" },
};

export const INDEX_GAPS = [
  "No antardasha-phala section is present. Pages 340 and 361 mention antardasha only for calculation or maraka houses.",
  "No moolatrikona dignity table is present in the indexed pages.",
  "No separate graha-in-rashi result section is keyed. Bhava results are on pages 330-331, and the OCR there is uneven.",
  "Guru dasha is present on page 363, but the heading is OCR'd as छुळळेशाफळन् and the name as बृहस्पतिका, so a plain गुरु search misses it.",
  "Mercury dasha on page 364 is OCR'd as बुघ, not बुध.",
  "The natural friendship table is documented from pages 160-161 and 170, but those indexed pages do not contain the readable maitri wording.",
];
