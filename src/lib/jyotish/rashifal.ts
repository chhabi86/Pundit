import { RASHIS, type RashiId } from "../rashis";
import {
  GRAHA_EN,
  GRAHA_NE,
  NAKSHATRAS,
  houseFrom,
  nakshatraIndex,
  namaksharForRashi,
} from "./constants";
import type { Place } from "../places";
import { grahaPositions, lagnaSidereal, sunriseAt, type GrahaPosition } from "./ephemeris";
import { panchangForDay, type Panchang } from "./panchang";
import { phalaPortion, practicalPhala, type GocharPlanet } from "./jyotih-sara-gochar";
import { neDigits } from "./sambat";

export const RASHIFAL_ENGINE = "jyotih-sara-gochar-v8";

export type ComputedRashifal = {
  rashi: RashiId;
  body_en: string;
  body_ne: string;
  body_hi: string;
  basis_en: string;
  basis_ne: string;
  namakshar: string;
  influence_en: string;
  influence_ne: string;
};

const ORDER = ["surya", "chandra", "mangal", "budha", "guru", "shukra", "shani", "rahu", "ketu"] as const;

export const RASHI_COLOR = [
  { en: "red", ne: "रातो", hi: "लाल" },
  { en: "white", ne: "सेतो", hi: "सफेद" },
  { en: "green", ne: "हरियो", hi: "हरा" },
  { en: "silver", ne: "चाँदी", hi: "चाँदी" },
  { en: "saffron", ne: "केसरी", hi: "केसरिया" },
  { en: "cream", ne: "क्रिम", hi: "क्रीम" },
  { en: "pink", ne: "गुलाबी", hi: "गुलाबी" },
  { en: "maroon", ne: "मैरुन", hi: "मैरून" },
  { en: "yellow", ne: "पहेंलो", hi: "पीला" },
  { en: "blue", ne: "नीलो", hi: "नीला" },
  { en: "grey", ne: "खरानी", hi: "स्लेटी" },
  { en: "gold", ne: "सुनौलो", hi: "सुनहरा" },
];

type Theme =
  | "gain"
  | "loss"
  | "opposition"
  | "ease"
  | "sorrow"
  | "health"
  | "workGood"
  | "workBad"
  | "family"
  | "caution";

const THEME: Record<GocharPlanet, Theme[]> = {
  surya: ["caution", "caution", "gain", "gain", "sorrow", "workGood", "caution", "health", "sorrow", "workGood", "gain", "loss"],
  chandra: ["ease", "loss", "gain", "health", "workBad", "gain", "gain", "health", "caution", "ease", "gain", "sorrow"],
  mangal: ["opposition", "loss", "gain", "workGood", "loss", "loss", "health", "health", "sorrow", "gain", "gain", "loss"],
  budha: ["workBad", "gain", "opposition", "gain", "health", "ease", "sorrow", "gain", "sorrow", "workGood", "gain", "loss"],
  guru: ["caution", "gain", "health", "opposition", "ease", "sorrow", "ease", "health", "ease", "sorrow", "gain", "health"],
  shukra: ["ease", "gain", "ease", "gain", "family", "opposition", "sorrow", "gain", "gain", "health", "gain", "gain"],
  shani: ["caution", "sorrow", "opposition", "ease", "family", "ease", "caution", "health", "ease", "loss", "gain", "caution"],
  rahu: ["loss", "loss", "gain", "opposition", "sorrow", "gain", "health", "caution", "opposition", "ease", "ease", "loss"],
  ketu: ["loss", "loss", "gain", "opposition", "sorrow", "gain", "health", "caution", "opposition", "ease", "ease", "loss"],
};

function grahaName(id: string, lang: "en" | "ne" | "hi") {
  return lang === "ne" ? GRAHA_NE[id] : GRAHA_EN[id];
}

function grahaOf(positions: GrahaPosition[], id: string) {
  const graha = positions.find((item) => item.id === id);
  if (!graha) throw new Error(`Missing ${id}`);
  return graha;
}

function houseOf(positions: GrahaPosition[], id: string, fromRashi: number) {
  return houseFrom(fromRashi, grahaOf(positions, id).rashi);
}

function isFull(positions: GrahaPosition[], id: GocharPlanet) {
  return phalaPortion(id, grahaOf(positions, id).degree).active;
}

function chartBasis(positions: GrahaPosition[], lagna: number, lang: "en" | "ne" | "hi") {
  const lagnaRashi = RASHIS[Math.floor(lagna / 30)];
  const lagnaName = lang === "ne" ? lagnaRashi.ne : lagnaRashi.roman;
  const rows = ORDER.map((id) => {
    const graha = grahaOf(positions, id);
    const rashi = RASHIS[graha.rashi];
    const nak = NAKSHATRAS[nakshatraIndex(graha.sidereal)];
    const retro = graha.retrograde ? (lang === "ne" ? " वक्री" : " retrograde") : "";
    const rashiName = lang === "ne" ? rashi.ne : rashi.roman;
    const nakName = lang === "ne" ? nak.ne : nak.en;
    return `${grahaName(id, lang)} ${rashiName} ${graha.degree.toFixed(2)}° ${nakName}${retro}`;
  });
  if (lang === "ne") return `सूर्योदय लग्न ${lagnaName} ${(lagna % 30).toFixed(2).replace(/\d/g, (digit) => "०१२३४५६७८९"[Number(digit)])}°। ${rows.join("; ").replace(/\d/g, (digit) => "०१२३४५६७८९"[Number(digit)])}।`;
  return `Sunrise lagna ${lagnaName} ${(lagna % 30).toFixed(2)}°. ${rows.join("; ")}.`;
}

function activeThemes(positions: GrahaPosition[], fromRashi: number) {
  const themes = new Set<Theme>();
  for (const id of ORDER) {
    if (!isFull(positions, id)) continue;
    const house = houseOf(positions, id, fromRashi);
    themes.add(THEME[id][house - 1] ?? "caution");
  }
  return themes;
}

function dayNumber(day: string) {
  return Math.floor(Date.parse(`${day}T00:00:00Z`) / 86400000);
}

function pickLine(day: string, rashi: number, salt: number, lang: "en" | "ne" | "hi", options: [string, string, string][]) {
  const choice = options[Math.abs(dayNumber(day) + rashi + salt) % options.length] ?? options[0];
  return lang === "hi" ? choice[2] : lang === "ne" ? choice[0] : choice[1];
}

export function luckyColour(day: string, rashi: number) {
  return RASHI_COLOR[(rashi + dayNumber(day)) % RASHI_COLOR.length] ?? RASHI_COLOR[0];
}

/** Colour named in a stored Rashifal sentence, so an archived label matches that sentence. */
export function colourNamedInBody(body: string) {
  return RASHI_COLOR.find((color) =>
    body.includes(`शुभ रङ ${color.ne}`) ||
    body.includes(`शुभ रंग ${color.hi}`) ||
    body.includes(`Lucky colour ${color.en}`),
  ) ?? null;
}

export function luckyNumber(day: string, moonNak: number, rashi: number) {
  return ((moonNak + rashi + dayNumber(day)) % 9) + 1;
}

function dayLines(day: string, positions: GrahaPosition[], fromRashi: number, lang: "en" | "ne" | "hi", salt = 0) {
  const themes = activeThemes(positions, fromRashi);
  const lines: string[] = [];
  const ne = lang === "ne";
  const hi = lang === "hi";
  const say = (options: [string, string, string][]) => pickLine(day, fromRashi, salt, lang, options);

  if (themes.has("gain") && themes.has("loss")) {
    lines.push(say([
      ["आज धन आउन सक्छ, तर खर्च वा नोक्सानीमा पनि ध्यान दिनुहोस्।", "Money can come in today, but watch spending and possible loss.", "आज धन आ सकता है, पर खर्च और संभावित हानि पर भी ध्यान रखें।"],
      ["आज आम्दानीको बाटो खुल्न सक्छ, खर्च भने नापेर गर्नुहोस्।", "Income can open today, but keep spending measured.", "आज आमदनी का रास्ता खुल सकता है, खर्च नापकर करें।"],
      ["आज धनको कुरा बन्न सक्छ, अनावश्यक खर्च नगर्नुहोस्।", "A money matter can settle today, so avoid needless spending.", "आज धन की बात बन सकती है, अनावश्यक खर्च न करें।"],
    ]));
  } else if (themes.has("gain") && themes.has("workBad")) {
    lines.push(say([
      ["आज धनको कुरा बन्न सक्छ, तर काममा हतार नगर्नुहोस्।", "A money matter can work out today, but do not rush the work.", "आज धन का काम बन सकता है, पर काम में जल्दबाज़ी न करें।"],
      ["आज लाभको संकेत छ, काम भने बिस्तारै सकाउनुहोस्।", "There is a sign of gain today, but finish the work slowly.", "आज लाभ का संकेत है, काम धीरे पूरा करें।"],
      ["आज धन आउन सक्छ, काममा भने धैर्य राख्नुहोस्।", "Money can come today, but keep patience with the work.", "आज धन आ सकता है, काम में धैर्य रखें।"],
    ]));
  } else if (themes.has("gain")) {
    lines.push(say([
      ["आज काम र धनको कुरा अघि बढ्न सक्छ।", "Work and money matters can move forward today.", "आज काम और धन की बात आगे बढ़ सकती है।"],
      ["आज कामबाट लाभ देखिन सक्छ।", "Work can show a gain today.", "आज काम से लाभ दिख सकता है।"],
      ["आज धनको कुरा मिलाउन सजिलो हुन सक्छ।", "A money matter can be easier to settle today.", "आज धन की बात सुलझाना आसान हो सकता है।"],
    ]));
  } else if (themes.has("loss") && themes.has("workBad")) {
    lines.push(say([
      ["आज काममा बाधा आउन सक्छ, र खर्चमा पनि सावधानी चाहिन्छ।", "Work may meet a delay today, and spending needs care.", "आज काम में रुकावट आ सकती है, और खर्च में सावधानी चाहिए।"],
      ["आज काम ढिलो हुन सक्छ, खर्च पनि कम राख्नुहोस्।", "Work may run late today, so keep spending low.", "आज काम देर हो सकता है, खर्च भी कम रखें।"],
      ["आज काममा अल्झन आउन सक्छ, र नोक्सानीबाट जोगिनुहोस्।", "Work may tangle today, and guard against loss.", "आज काम में उलझन आ सकती है, और हानि से बचें।"],
    ]));
  } else if (themes.has("loss")) {
    lines.push(say([
      ["आज खर्च र नोक्सानीमा सावधानी राख्नुहोस्।", "Be careful with spending and possible loss today.", "आज खर्च और हानि में सावधानी रखें।"],
      ["आज खर्च घटाएर नोक्सानीबाट जोगिनुहोस्।", "Keep spending down today and avoid a loss.", "आज खर्च घटाकर हानि से बचें।"],
      ["आज पैसा खर्च गर्दा हिसाब मिलाएर मात्र अघि बढ्नुहोस्।", "Check the figures before you spend today.", "आज पैसा खर्च करने से पहले हिसाब मिलाएँ।"],
    ]));
  } else if (themes.has("workGood")) {
    lines.push(say([
      ["आज काम सहज रूपमा अघि बढ्न सक्छ।", "Work can move ahead more easily today.", "आज काम आसानी से आगे बढ़ सकता है।"],
      ["आज अधुरो काम सकाउन सजिलो हुन सक्छ।", "Unfinished work can be easier to finish today.", "आज अधूरा काम पूरा करना आसान हो सकता है।"],
      ["आज काममा साथ मिल्न सक्छ।", "Help with the work can come today.", "आज काम में साथ मिल सकता है।"],
    ]));
  } else if (themes.has("workBad")) {
    lines.push(say([
      ["आज काममा बाधा आउन सक्छ, हतार नगर्नुहोस्।", "Work may meet a delay today, so do not rush.", "आज काम में रुकावट आ सकती है, जल्दबाज़ी न करें।"],
      ["आज काम बिस्तारै गर्नुहोस्, हतारले बिग्रन सक्छ।", "Do the work slowly today, haste can spoil it.", "आज काम धीरे करें, जल्दबाज़ी से बिगड़ सकता है।"],
      ["आज काममा ढिलाइ हुन सक्छ, समय दिएर सकाउनुहोस्।", "Work may be delayed today, so give it time.", "आज काम में देरी हो सकती है, समय देकर पूरा करें।"],
    ]));
  }

  if (themes.has("family") && themes.has("ease")) {
    lines.push(say([
      ["घरपरिवार र मन दुवैमा सहजता रहन सक्छ।", "Home and mood can both feel easier today.", "घर और मन दोनों में सहजता रह सकती है।"],
      ["आज घरमा कुराकानी सहज हुन सक्छ।", "Talk at home can feel easier today.", "आज घर में बातचीत सहज हो सकती है।"],
      ["आज परिवारसँग समय बिताउँदा मन हलुका हुन सक्छ।", "Time with family can lighten the mood today.", "आज परिवार के साथ समय बिताने पर मन हल्का हो सकता है।"],
    ]));
  } else if (themes.has("family")) {
    lines.push(say([
      ["आज घरपरिवारबाट खुसी मिल्न सक्छ।", "Joy may come through family today.", "आज परिवार से खुशी मिल सकती है।"],
      ["आज घरका मान्छेबाट सहयोग मिल्न सक्छ।", "Help may come from people at home today.", "आज घर के लोगों से सहयोग मिल सकता है।"],
      ["आज परिवारको कुरा सुन्दा मन शान्त रहन सक्छ।", "Listening to family can keep the mind calm today.", "आज परिवार की बात सुनने पर मन शांत रह सकता है।"],
    ]));
  } else if (themes.has("ease") && themes.has("sorrow")) {
    lines.push(say([
      ["मन केही सहज हुन सक्छ, तर चिन्ता पनि नजिक रहन सक्छ।", "The mood may ease, though worry can still sit close.", "मन कुछ हल्का हो सकता है, पर चिंता भी पास रह सकती है।"],
      ["आज मन कहिले हलुका, कहिले भारी हुन सक्छ।", "The mood may turn light and then heavy today.", "आज मन कभी हल्का, कभी भारी हो सकता है।"],
      ["आज मन सम्हालेर बोल्नुहोस्, चिन्ता बढ्न सक्छ।", "Speak carefully today, worry can rise.", "आज मन संभालकर बोलें, चिंता बढ़ सकती है।"],
    ]));
  } else if (themes.has("ease")) {
    lines.push(say([
      ["आज मन र सम्बन्धमा सहजता रहन सक्छ।", "Mood and relationships can feel easier today.", "आज मन और संबंधों में सहजता रह सकती है।"],
      ["आज नजिकका मान्छेसँग कुरा मिलाउन सजिलो हुन सक्छ।", "It can be easier to settle a talk with someone close today.", "आज करीबी लोगों से बात सुलझाना आसान हो सकता है।"],
      ["आज मन शान्त राख्दा सम्बन्ध सहज रहन सक्छ।", "Relationships can stay easier if the mind stays calm today.", "आज मन शांत रखने पर संबंध सहज रह सकते हैं।"],
    ]));
  } else if (themes.has("sorrow")) {
    lines.push(say([
      ["आज मन भारी हुन सक्छ, बोली नरम राख्नुहोस्।", "The mood may feel heavy today, so keep speech gentle.", "आज मन भारी हो सकता है, वाणी नरम रखें।"],
      ["आज मन दुख्न सक्छ, आफूलाई समय दिनुहोस्।", "The heart may feel sore today, so give yourself time.", "आज मन दुख सकता है, स्वयं को समय दें।"],
      ["आज मनको कुरा बिस्तारै भन्नुहोस्।", "Say what is on your mind slowly today.", "आज मन की बात धीरे कहें।"],
    ]));
  } else if (themes.has("opposition")) {
    lines.push(say([
      ["आज विवाद वा विरोधबाट टाढा रहनुहोस्।", "Stay clear of quarrels and opposition today.", "आज विवाद और विरोध से दूर रहें।"],
      ["आज बहस नबढाउनुहोस्।", "Do not let an argument grow today.", "आज बहस न बढ़ाएँ।"],
      ["आज कसैसँग ठोक्किनुभन्दा पछि हट्नुहोस्।", "Step back rather than clash with anyone today.", "आज किसी से टकराने के बजाय पीछे हटें।"],
    ]));
  }

  if (themes.has("health")) {
    lines.push(say([
      ["आज स्वास्थ्य र शरीरमा सावधानी राख्नुहोस्।", "Take care of health and the body today.", "आज स्वास्थ्य और शरीर का ध्यान रखें।"],
      ["आज शरीरलाई आराम र नियमित खाना दिनुहोस्।", "Give the body rest and regular meals today.", "आज शरीर को आराम और नियमित भोजन दें।"],
      ["आज थकान बढ्न सक्छ, कामको गति मिलाउनुहोस्।", "Tiredness can rise today, so pace the work.", "आज थकान बढ़ सकती है, काम की गति संभालें।"],
    ]));
  } else if (themes.has("opposition") && !lines.some((line) => line.includes(hi ? "विवाद" : ne ? "विवाद" : "quarrel") || line.includes(hi ? "बहस" : ne ? "बहस" : "argument") || line.includes(hi ? "टकरा" : ne ? "ठोक्क" : "clash"))) {
    lines.push(say([
      ["आज विवाद वा विरोधबाट टाढा रहनुहोस्।", "Stay clear of quarrels and opposition today.", "आज विवाद और विरोध से दूर रहें।"],
      ["आज बहस नबढाउनुहोस्।", "Do not let an argument grow today.", "आज बहस न बढ़ाएँ।"],
      ["आज कसैसँग ठोक्किनुभन्दा पछि हट्नुहोस्।", "Step back rather than clash with anyone today.", "आज किसी से टकराने के बजाय पीछे हटें।"],
    ]));
  } else if (themes.has("caution")) {
    lines.push(say([
      ["आज हतार र ठूलो निर्णयमा संयम राख्नुहोस्।", "Stay measured with haste and big decisions today.", "आज जल्दबाज़ी और बड़े निर्णय में संयम रखें।"],
      ["आज ठूलो निर्णय एकै दिनमा नटुङ्ग्याउनुहोस्।", "Do not finish a big decision in one day.", "आज बड़ा निर्णय एक ही दिन में न निपटाएँ।"],
      ["आज हतारमा कबुल नगर्नुहोस्।", "Do not make a promise in haste today.", "आज जल्दबाज़ी में वचन न दें।"],
    ]));
  }

  if (lines.length === 0) {
    const fallback = ORDER.find((id) => isFull(positions, id));
    if (fallback) {
      const text = practicalPhala(fallback, houseOf(positions, fallback, fromRashi));
      lines.push(hi ? text.ne.replace(/आज/g, "आज") : ne ? text.ne : text.en);
    }
  }
  const kept = lines.slice(0, 3);
  if (kept.length > 1 && (dayNumber(day) + fromRashi + salt) % 2 === 1) kept.reverse();
  return kept;
}

function previousDay(day: string) {
  const date = new Date(`${day}T00:00:00Z`);
  date.setUTCDate(date.getUTCDate() - 1);
  return date.toISOString().slice(0, 10);
}

export function computeDayRashifal(
  day: string,
  place: Place,
  salt = 0,
  checkPrevious = true,
): {
  panchang: Panchang;
  entries: ComputedRashifal[];
  positions: GrahaPosition[];
} {
  const sunrise = sunriseAt(place, day);
  const positions = grahaPositions(sunrise);
  const moon = grahaOf(positions, "chandra");
  const lagna = lagnaSidereal(sunrise, place.latitude, place.longitude);
  const panchang = panchangForDay(day, place);
  const moonNak = nakshatraIndex(moon.sidereal);

  const entries = RASHIS.map((rashi, index) => {
    const lucky = luckyNumber(day, moonNak, index);
    const color = luckyColour(day, index);
    const syllables = namaksharForRashi(index).join(", ");
    const moonHouse = houseOf(positions, "chandra", index);
    const moonFull = isFull(positions, "chandra");

    const bodyEn = [
      ...dayLines(day, positions, index, "en", salt),
      moonFull && moonHouse === 8 ? "This is Chandrashtama, so keep travel and new commitments light." : "",
      `Lucky colour ${color.en}, lucky number ${lucky}.`,
    ]
      .filter(Boolean)
      .join(" ");

    const bodyNe = [
      ...dayLines(day, positions, index, "ne", salt),
      moonFull && moonHouse === 8 ? "आज चन्द्राष्टम छ, यात्रा र नयाँ कबुल कम राख्नुहोस्।" : "",
      `शुभ रङ ${color.ne}, शुभ अङ्क ${String(lucky).replace(/\d/g, (digit) => "०१२३४५६७८९"[Number(digit)])}।`,
    ]
      .filter(Boolean)
      .join(" ");

    const bodyHi = [
      ...dayLines(day, positions, index, "hi", salt),
      moonFull && moonHouse === 8 ? "आज चंद्राष्टम है, यात्रा और नई प्रतिबद्धता हल्की रखें।" : "",
      `शुभ रंग ${color.hi ?? color.ne}, शुभ अंक ${String(lucky).replace(/\d/g, (digit) => "०१२३४५६७८९"[Number(digit)])}।`,
    ]
      .filter(Boolean)
      .join(" ");

    const basisEn = [
      `Sunrise ${place.city} ${panchang.sunriseNpt} ${place.timeZone}. Lahiri ayanamsa ${panchang.ayanamsa.toFixed(4)}°.`,
      chartBasis(positions, lagna, "en"),
      `Namakshar: ${syllables}.`,
      "The visible reading uses only Jyotih Sara results that are full for the planet's place in the sign.",
    ].join(" ");
    const basisNe = [
      `${place.cityNe} सूर्योदय ${neDigits(panchang.sunriseNpt)} स्थानीय समय। लाहिरी अयनांश ${neDigits(panchang.ayanamsa.toFixed(4))}°।`,
      chartBasis(positions, lagna, "ne"),
      `नामाक्षर: ${syllables}।`,
      "देखिने पाठमा ज्योतिःसारःका ती फल मात्र छन् जुन ग्रहको राशिभित्रको स्थानअनुसार पूर्ण छन्।",
    ].join(" ");

    return {
      rashi: rashi.id,
      body_en: bodyEn,
      body_ne: bodyNe,
      body_hi: bodyHi,
      basis_en: basisEn,
      basis_ne: basisNe,
      namakshar: syllables,
      influence_en: "",
      influence_ne: "",
    };
  });

  if (salt === 0 && checkPrevious) {
    const yesterdayDay = previousDay(day);
    const beforeDay = previousDay(yesterdayDay);
    const yesterdayBase = computeDayRashifal(yesterdayDay, place, 0, false);
    const beforeBase = computeDayRashifal(beforeDay, place, 0, false);
    const yesterday = yesterdayBase.entries.some((entry, index) => entry.body_ne === beforeBase.entries[index]?.body_ne)
      ? computeDayRashifal(yesterdayDay, place, 1, false)
      : yesterdayBase;
    const repeated = entries.some((entry, index) => entry.body_ne === yesterday.entries[index]?.body_ne || entry.body_en === yesterday.entries[index]?.body_en || entry.body_hi === yesterday.entries[index]?.body_hi);
    if (repeated) return computeDayRashifal(day, place, 1, false);
  }

  return { panchang, entries, positions };
}
