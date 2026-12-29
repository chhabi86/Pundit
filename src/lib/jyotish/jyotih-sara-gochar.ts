export type GocharPlanet = "surya" | "chandra" | "mangal" | "budha" | "guru" | "shukra" | "shani" | "rahu" | "ketu";

export type GocharPhala = {
  ne: string;
  en: string;
  chartNe: string;
  chartEn: string;
  favorable: boolean;
  differs: boolean;
};

function row(
  ne: string,
  en: string,
  chartNe: string,
  chartEn: string,
  favorable: boolean,
  differs = false,
): GocharPhala {
  return { ne, en, chartNe, chartEn, favorable, differs };
}

const PHALA: Record<GocharPlanet, GocharPhala[]> = {
  surya: [
    row("यात्रा", "travel", "स्थानहानि", "loss of position", false, true),
    row("भय", "fear", "भय", "fear", false),
    row("लक्ष्मी", "prosperity", "धन", "wealth", true),
    row("धन", "wealth", "कष्ट", "hardship", true, true),
    row("दीनता", "humiliation", "दीनता", "humiliation", false),
    row("शत्रुनाश", "defeat of enemies", "शत्रुक्षय", "defeat of enemies", true),
    row("वाहन नाश", "loss of a vehicle", "मार्ग", "a journey", false, true),
    row("पीडा", "pain", "पीडा", "pain", false),
    row("कान्तिनाश", "loss of lustre", "कान्तिक्षय", "loss of lustre", false),
    row("अभीष्टसिद्धि", "fulfilment of the wish", "कार्यसिद्धि", "success in work", true),
    row("लाभ", "gain", "द्रव्य", "wealth", true),
    row("व्यय", "expense", "व्यय", "expense", false),
  ],
  chandra: [
    row("उत्तम भोजन", "good food", "अन्न", "food", true),
    row("धनक्षय", "loss of wealth", "वित्तक्षय", "loss of wealth", false),
    row("लाभ", "gain", "द्रव्य", "wealth", true),
    row("कुक्षिपीडा", "stomach discomfort", "कुक्षिरोग", "stomach illness", false),
    row("कार्यनाश", "ruin of work", "कार्यभङ्ग", "broken work", false),
    row("लाभ", "gain", "द्रव्यलाभ", "gain of wealth", true),
    row("धन", "wealth", "धन", "wealth", true),
    row("रोग", "illness", "रोग", "illness", false),
    row("राजभय", "trouble from authority", "राजभय", "trouble from authority", false),
    row("सुख", "comfort", "सौख्य", "comfort", true),
    row("लाभ", "gain", "लाभ", "gain", true),
    row("शोक", "sorrow", "शोक", "sorrow", false),
  ],
  mangal: [
    row("भय", "fear", "भय", "fear", false),
    row("क्षय", "loss", "क्षति", "injury", false),
    row("धन", "wealth", "धन", "wealth", true),
    row("वृद्धि", "increase", "शत्रु", "enemies", true, true),
    row("धननाश", "loss of wealth", "द्रव्य", "wealth", false, true),
    row("धनको हानि", "loss of wealth", "धन", "wealth", false, true),
    row("पक्षघात", "paralysis", "अर्थनाश", "loss of means", false),
    row("रोग", "illness", "शस्त्रभय", "fear of weapons", false, true),
    row("शोक", "sorrow", "रोग", "illness", false, true),
    row("लाभ", "gain", "शोक", "sorrow", true, true),
    row("लाभ", "gain", "लाभ", "gain", true),
    row("व्यय", "expense", "व्यय", "expense", false),
  ],
  budha: [
    row("बन्धन", "bondage", "बन्ध", "bondage", false),
    row("धन", "wealth", "द्रव्य", "wealth", true),
    row("शत्रुदेखि भय", "fear of enemies", "शत्रु", "enemies", false),
    row("धनको प्राप्ति", "gain of wealth", "धन", "wealth", true),
    row("पीडा", "pain", "पीडा", "pain", false),
    row("स्थिति", "stability", "स्थिति", "stability", true),
    row("पीडा", "pain", "पीडा", "pain", false),
    row("धनलाभ", "gain of wealth", "द्रव्य", "wealth", true),
    row("खेद", "distress", "पीडा", "pain", false),
    row("सुख", "comfort", "सुख", "comfort", true),
    row("लाभ", "gain", "लाभ", "gain", true),
    row("धनको हानि", "loss of wealth", "द्रव्यक्षय", "loss of wealth", false),
  ],
  guru: [
    row("भय", "fear", "भय", "fear", false),
    row("धन", "wealth", "द्रव्य", "wealth", true),
    row("पीडा", "pain", "क्लेश", "distress", false),
    row("शत्रुको वृद्धि", "increase of enemies", "शत्रुवृद्धि", "increase of enemies", false),
    row("सुख", "comfort", "सौख्य", "comfort", true),
    row("शोक", "sorrow", "शोक", "sorrow", false),
    row("राजमान", "honour from authority", "राजमान", "honour from authority", true),
    row("रोग", "illness", "रोग", "illness", false),
    row("सुख", "comfort", "सौख्य", "comfort", true),
    row("दीनता", "humiliation", "दैन्य", "humiliation", false),
    row("धन", "wealth", "मान", "honour", true),
    row("पीडा", "pain", "पीडा", "pain", false),
  ],
  shukra: [
    row("शत्रुको नाश", "defeat of enemies", "शत्रुक्षय", "defeat of enemies", true),
    row("धनलाभ", "gain of wealth", "द्रव्य", "wealth", true),
    row("बहुसुख", "much comfort", "सुख", "comfort", true),
    row("धन", "wealth", "द्रव्यलाभ", "gain of wealth", true),
    row("पुत्र", "children", "सुतप्रीति", "joy from children", true),
    row("शत्रुवृद्धि", "increase of enemies", "शत्रुवृद्धि", "increase of enemies", false),
    row("शोक", "sorrow", "शोक", "sorrow", false),
    row("धनप्राप्ति", "gain of wealth", "द्रव्यप्राप्ति", "gain of wealth", true),
    row("उत्तम वस्त्र", "fine clothing", "वस्त्र", "clothing", true),
    row("पीडा", "pain", "पीडा", "pain", false),
    row("धनवृद्धि", "increase of wealth", "द्रव्य", "wealth", true),
    row("धनको लाभ", "gain of wealth", "द्रव्य", "wealth", true),
  ],
  shani: [
    row("बुद्धिनाश", "loss of judgment", "नाश", "ruin", false),
    row("क्लेश", "distress", "क्लेश", "distress", false),
    row("शत्रुवृद्धि", "increase of enemies", "सुख", "comfort", false, true),
    row("सुख", "comfort", "शत्रुवृद्धि", "increase of enemies", true, true),
    row("पुत्रदेखि सुख", "happiness from children", "पुत्रसुख", "happiness from children", true),
    row("शारीरिक सुख", "bodily comfort", "सुख", "comfort", true),
    row("दोष", "fault", "दोष", "fault", false),
    row("पीडा", "pain", "पीडा", "pain", false),
    row("सुख", "comfort", "अर्थव्यय", "expense of wealth", true, true),
    row("निर्धनता", "poverty", "दौर्मनस्य", "distress of mind", false),
    row("धनलाभ", "gain of wealth", "धनाप्ति", "gain of wealth", true),
    row("अनेक प्रकारको अनर्थ", "harm of many kinds", "नाना अनर्थ", "harm of many kinds", false),
  ],
  rahu: rahuKetu(),
  ketu: rahuKetu(),
};

function rahuKetu(): GocharPhala[] {
  return [
    row("हानि", "loss", "हानि", "loss", false),
    row("निर्धनता", "poverty", "निर्धनता", "poverty", false),
    row("धन", "wealth", "धन", "wealth", true),
    row("कलह", "quarrel", "वैर", "hostility", false),
    row("शोक", "sorrow", "शोक", "sorrow", false),
    row("धन", "wealth", "वित्त", "wealth", true),
    row("पीडा", "pain", "वाद", "dispute", false),
    row("पाप", "wrongdoing", "पीडन", "affliction", false),
    row("वैर", "hostility", "पाप", "wrongdoing", false),
    row("सुख", "comfort", "वैर", "hostility", true, true),
    row("सुख", "comfort", "सौख्य", "comfort", true),
    row("धन हानि", "loss of wealth", "द्रव्यहानि", "loss of wealth", false),
  ];
}

export const JYOTIH_SARA_GOOD: Record<GocharPlanet, number[]> = {
  surya: housesWhere("surya"),
  chandra: housesWhere("chandra"),
  mangal: housesWhere("mangal"),
  budha: housesWhere("budha"),
  guru: housesWhere("guru"),
  shukra: housesWhere("shukra"),
  shani: housesWhere("shani"),
  rahu: housesWhere("rahu"),
  ketu: housesWhere("ketu"),
};

function housesWhere(planet: GocharPlanet) {
  return PHALA[planet].flatMap((item, index) => (item.favorable ? [index + 1] : []));
}

export const GRAHA_DAAN: Record<GocharPlanet, { ne: string; en: string }> = {
  surya: { ne: "गहूँ, गुड़, माणिक्य", en: "wheat, jaggery, ruby" },
  chandra: { ne: "चामल, दही, सेतो वस्त्र", en: "rice, curd, white cloth" },
  mangal: { ne: "मसूर, गुड़, ताँबो", en: "red lentils, jaggery, copper" },
  budha: { ne: "मूँग, घृत, पन्ना", en: "green gram, ghee, emerald" },
  guru: { ne: "बेसार, शक्कर, पीत वस्त्र", en: "turmeric, sugar, yellow cloth" },
  shukra: { ne: "सेतो चामल, गाई, चाँदी", en: "white rice, a cow, silver" },
  shani: { ne: "माष, तिल, तेल", en: "black gram, sesame, oil" },
  rahu: { ne: "गोमेद, सेतो वस्त्र, तिल", en: "hessonite, white cloth, sesame" },
  ketu: { ne: "वैदूर्य, तिल, कम्बल", en: "cat's eye, sesame, a blanket" },
};

export function gocharPhala(planet: GocharPlanet, house: number) {
  const item = PHALA[planet][house - 1];
  if (!item) throw new Error(`Missing gochar phala for ${planet} house ${house}`);
  return item;
}

export function isGocharFavorable(planet: GocharPlanet, house: number) {
  return gocharPhala(planet, house).favorable;
}

/** Jyotih Sara verse 22: where in the sign the planet gives its transit result. */
export function phalaPortion(planet: GocharPlanet, degree: number) {
  const part: "adi" | "madhya" | "antya" = degree < 10 ? "adi" : degree < 20 ? "madhya" : "antya";
  if (planet === "budha") {
    return {
      active: true,
      weight: 1,
      part,
      ruleNe: "बुध सधैं फल दिन्छ",
      ruleEn: "Mercury gives its result throughout the sign",
    };
  }
  if (planet === "surya" || planet === "mangal") {
    const active = part === "adi";
    return {
      active,
      weight: active ? 1 : 0.35,
      part,
      ruleNe: "राशिको आदिमा फल",
      ruleEn: "result in the first third of the sign",
    };
  }
  if (planet === "guru" || planet === "shukra" || planet === "chandra" || planet === "shani") {
    const active = part === "antya";
    return {
      active,
      weight: active ? 1 : 0.35,
      part,
      ruleNe: "राशिको अन्त्यमा फल",
      ruleEn: "result in the last third of the sign",
    };
  }
  return {
    active: true,
    weight: 1,
    part,
    ruleNe: "श्लोक २२ ले राहु र केतुलाई राशिको अंश तोकेको छैन",
    ruleEn: "verse 22 does not assign Rahu or Ketu a portion of the sign",
  };
}

export function partName(part: "adi" | "madhya" | "antya", lang: "en" | "ne" | "hi") {
  if (lang === "ne") return part === "adi" ? "आदि" : part === "madhya" ? "मध्य" : "अन्त्य";
  return part === "adi" ? "first third" : part === "madhya" ? "middle third" : "last third";
}

const PRACTICAL: Record<GocharPlanet, { ne: string; en: string }[]> = {
  surya: [
    g("आज यात्रा वा स्थान परिवर्तनको कुरा आउन सक्छ।", "Travel or a change of place may come up today."),
    g("आज डर वा हिचकिचाहटले काम रोक्न सक्छ।", "Hesitation or worry may slow the day."),
    g("आज कामबाट राम्रो फल र समृद्धि आउन सक्छ।", "Work can bring a good result and some prosperity."),
    g("आज धनको कुरा अघि बढ्न सक्छ।", "Money matters can move forward today."),
    g("आज मान घट्ने वा अप्ठ्यारो महसुस हुन सक्छ।", "You may feel slighted or held back today."),
    g("आज विरोधी कमजोर पर्छन्, अडान राख्नुहोस्।", "Opposition is weaker today, so hold your ground."),
    g("आज सवारी वा बाटोमा सावधानी राख्नुहोस्।", "Take care with vehicles and the road today."),
    g("आज शरीरमा पीडा वा थकान हुन सक्छ।", "The body may feel pain or fatigue today."),
    g("आज अनुहारको चमक र आत्मविश्वास घट्न सक्छ।", "Confidence and ease may dip today."),
    g("आज सोचेको काम पूरा हुने योग छ।", "A hoped-for task can be completed today."),
    g("आज लाभको योग छ।", "There is a chance of gain today."),
    g("आज खर्च बढ्न सक्छ।", "Spending may rise today."),
  ],
  chandra: [
    g("आज राम्रो भोजन र सन्तुष्टि मिल्नेछ।", "Good food and a sense of ease are likely today."),
    g("आज धन खर्च हुन सक्छ, हिसाब राख्नुहोस्।", "Money may go out today, so keep an eye on spending."),
    g("आज लाभ हुने योग छ।", "There is a chance of gain today."),
    g("आज पेटमा असजिलो हुन सक्छ, खानपानमा ध्यान दिनुहोस्।", "The stomach may feel uneasy, so eat carefully."),
    g("आज काम बिग्रन सक्छ, हतार नगर्नुहोस्।", "Work can go wrong today, so do not rush."),
    g("आज लाभ हुनेछ।", "Gain is likely today."),
    g("आज धन आउने योग छ।", "Money can come in today."),
    g("आज स्वास्थ्यमा सावधानी राख्नुहोस्।", "Take care of your health today."),
    g("आज अधिकारी वा कामकाजमा झमेला आउन सक्छ।", "Dealings with authority may be troublesome today."),
    g("आज मन शान्त र सुखद रहनेछ।", "The mind can stay calm and comfortable today."),
    g("आज लाभ हुनेछ।", "Gain is likely today."),
    g("आज मनमा शोक वा चिन्ता आउन सक्छ।", "Sorrow or worry may weigh on the mind today."),
  ],
  mangal: [
    g("आज डर वा झगडाबाट बच्नुहोस्।", "Avoid fear and quarrels today."),
    g("आज नोक्सानी हुन सक्छ, सावधानी राख्नुहोस्।", "A loss is possible today, so stay careful."),
    g("आज धन आउने योग छ।", "Money can come in today."),
    g("आज काममा वृद्धि हुन सक्छ।", "Work can increase today."),
    g("आज धनको नोक्सानी हुन सक्छ।", "Money may be lost today."),
    g("आज धन घट्न सक्छ, खर्च रोक्नुहोस्।", "Funds may shrink, so hold back spending."),
    g("आज शरीरमा कडा पीडा वा चोटबाट बच्नुहोस्।", "Guard against sharp pain or injury today."),
    g("आज रोग वा हतियारको डरबाट सावधान रहनुहोस्।", "Be careful about illness and sharp risk today."),
    g("आज मन भारी हुन सक्छ।", "The mood may feel heavy today."),
    g("आज मेहनतबाट लाभ हुन सक्छ।", "Effort can bring a gain today."),
    g("आज लाभ हुनेछ।", "Gain is likely today."),
    g("आज खर्च बढ्न सक्छ।", "Spending may rise today."),
  ],
  budha: [
    g("आज काममा बाधा वा अल्झन आउन सक्छ।", "Work may feel blocked or tangled today."),
    g("आज धनको कुरा बन्न सक्छ।", "A money matter can work out today."),
    g("आज विरोधीबाट सावधान रहनुहोस्।", "Stay alert to opposition today."),
    g("आज धन प्राप्त हुन सक्छ।", "Money can be received today."),
    g("आज पीडा वा असजिलो हुन सक्छ।", "Pain or discomfort is possible today."),
    g("आज अवस्था स्थिर रहनेछ।", "Conditions can stay steady today."),
    g("आज बोली र सम्झौतामा पीडा हुन सक्छ।", "Talks and agreements may bring strain today."),
    g("आज धनलाभ हुन सक्छ।", "A gain of money is possible today."),
    g("आज मनमा खेद रहन सक्छ।", "Regret may linger today."),
    g("आज काममा सुख र सहजता रहनेछ।", "Work can feel easier and more comfortable today."),
    g("आज लाभ हुनेछ।", "Gain is likely today."),
    g("आज धन घट्न सक्छ।", "Money may decrease today."),
  ],
  guru: [
    g("आज डर वा अन्योल रहन सक्छ।", "Fear or uncertainty may remain today."),
    g("आज धन आउने योग छ।", "Money can come in today."),
    g("आज पीडा वा क्लेश हुन सक्छ।", "Pain or distress is possible today."),
    g("आज विरोधी बढ्न सक्छन्।", "Opposition may increase today."),
    g("आज सुख मिल्नेछ।", "Comfort is likely today."),
    g("आज मनमा शोक आउन सक्छ।", "Sorrow may touch the day."),
    g("आज मान र सहयोग मिल्न सक्छ।", "Respect and support can come today."),
    g("आज स्वास्थ्यमा सावधानी राख्नुहोस्।", "Take care of your health today."),
    g("आज सुख रहनेछ।", "The day can stay comfortable."),
    g("आज मान घट्ने महसुस हुन सक्छ।", "You may feel overlooked today."),
    g("आज धन र मान दुवै मिल्न सक्छ।", "Money and respect can both come today."),
    g("आज पीडा वा असजिलो हुन सक्छ।", "Pain or discomfort is possible today."),
  ],
  shukra: [
    g("आज विरोधी शान्त हुन सक्छन्।", "Opposition may ease today."),
    g("आज धनलाभ हुन सक्छ।", "A gain of money is possible today."),
    g("आज धेरै सुख मिल्न सक्छ।", "The day can bring a good deal of comfort."),
    g("आज धन आउने योग छ।", "Money can come in today."),
    g("आज सन्तान वा घरपरिवारबाट खुसी मिल्न सक्छ।", "Joy may come through children or family today."),
    g("आज विरोधी बढ्न सक्छन्।", "Opposition may increase today."),
    g("आज मनमा शोक आउन सक्छ।", "Sorrow may touch the day."),
    g("आज धन प्राप्त हुन सक्छ।", "Money can be received today."),
    g("आज राम्रो वस्त्र वा सरसामान मिल्न सक्छ।", "Good clothing or belongings may come today."),
    g("आज पीडा वा असजिलो हुन सक्छ।", "Pain or discomfort is possible today."),
    g("आज धन बढ्ने योग छ।", "Wealth can increase today."),
    g("आज धनको लाभ हुन सक्छ।", "A gain of money is possible today."),
  ],
  shani: [
    g("आज सोचाइ धमिलो हुन सक्छ, ठूलो निर्णय सार्नुहोस्।", "Judgment may be clouded, so postpone a big decision."),
    g("आज क्लेश वा झन्झट आउन सक्छ।", "Distress or bother may come today."),
    g("आज विरोधी बढ्न सक्छन्।", "Opposition may increase today."),
    g("आज सुख मिल्न सक्छ।", "Comfort is possible today."),
    g("आज सन्तानबाट सुख मिल्न सक्छ।", "Happiness may come through children today."),
    g("आज शरीरमा आराम मिल्न सक्छ।", "The body may feel easier today."),
    g("आज दोष वा आरोपबाट बच्नुहोस्।", "Avoid fault-finding and blame today."),
    g("आज पीडा हुन सक्छ।", "Pain is possible today."),
    g("आज सुख मिल्न सक्छ।", "Comfort is possible today."),
    g("आज धनको कमी महसुस हुन सक्छ।", "Money may feel tight today."),
    g("आज धनलाभ हुन सक्छ।", "A gain of money is possible today."),
    g("आज धेरै किसिमको बाधा आउन सक्छ, संयम राख्नुहोस्।", "Several kinds of trouble may come, so stay restrained."),
  ],
  rahu: rahuKetuPractical(),
  ketu: rahuKetuPractical(),
};

function g(ne: string, en: string) {
  return { ne, en };
}

function rahuKetuPractical() {
  return [
    g("आज नोक्सानीबाट सावधान रहनुहोस्।", "Watch for loss today."),
    g("आज धनको कमी महसुस हुन सक्छ।", "Money may feel short today."),
    g("आज धन आउने योग छ।", "Money can come in today."),
    g("आज घर वा काममा कलह हुन सक्छ।", "A quarrel at home or at work is possible today."),
    g("आज मनमा शोक आउन सक्छ।", "Sorrow may touch the day."),
    g("आज धन आउने योग छ।", "Money can come in today."),
    g("आज पीडा वा विवाद हुन सक्छ।", "Pain or dispute is possible today."),
    g("आज गलत काम वा दबाबबाट बच्नुहोस्।", "Stay away from wrongdoing and pressure today."),
    g("आज वैर बढ्न सक्छ।", "Hostility may increase today."),
    g("आज सुख मिल्न सक्छ।", "Comfort is possible today."),
    g("आज सुख रहनेछ।", "The day can stay comfortable."),
    g("आज धन घट्न सक्छ।", "Money may decrease today."),
  ];
}

export function practicalPhala(planet: GocharPlanet, house: number) {
  const item = PRACTICAL[planet][house - 1];
  if (!item) throw new Error(`Missing practical phala for ${planet} house ${house}`);
  return item;
}
