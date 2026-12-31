type LangName = "ne" | "hi";

const CITY_NAMES: Record<string, { ne: string; hi: string }> = {
  columbus: { ne: "कोलम्बस", hi: "कोलंबस" },
  cleveland: { ne: "क्लिभल्याण्ड", hi: "क्लीवलैंड" },
  cincinnati: { ne: "सिनसिनाटी", hi: "सिनसिनाटी" },
  toledo: { ne: "टोलेडो", hi: "टोलेडो" },
  akron: { ne: "एक्रन", hi: "एक्रन" },
  dayton: { ne: "डेटन", hi: "डेटन" },
  "new york": { ne: "न्यु योर्क", hi: "न्यूयॉर्क" },
  "los angeles": { ne: "लस एन्जलस", hi: "लॉस एंजिल्स" },
  chicago: { ne: "शिकागो", hi: "शिकागो" },
  houston: { ne: "ह्युस्टन", hi: "ह्यूस्टन" },
  philadelphia: { ne: "फिलाडेल्फिया", hi: "फिलाडेल्फिया" },
  phoenix: { ne: "फिनिक्स", hi: "फीनिक्स" },
  "san antonio": { ne: "सान एन्टोनियो", hi: "सैन एंटोनियो" },
  "san diego": { ne: "सान डिएगो", hi: "सैन डिएगो" },
  dallas: { ne: "डलास", hi: "डलास" },
  "san jose": { ne: "सान होजे", hi: "सैन होज़े" },
  austin: { ne: "अस्टिन", hi: "ऑस्टिन" },
  jacksonville: { ne: "ज्याक्सनभिल", hi: "जैक्सनविल" },
  "fort worth": { ne: "फोर्ट वर्थ", hi: "फोर्ट वर्थ" },
  "san francisco": { ne: "सान फ्रान्सिस्को", hi: "सैन फ्रांसिस्को" },
  indianapolis: { ne: "इन्डियानापोलिस", hi: "इंडियानापोलिस" },
  seattle: { ne: "सियाटल", hi: "सिएटल" },
  denver: { ne: "डेन्भर", hi: "डेनवर" },
  boston: { ne: "बोस्टन", hi: "बोस्टन" },
  nashville: { ne: "न्यासभिल", hi: "नैशविल" },
  detroit: { ne: "डेट्रोइट", hi: "डेट्रॉइट" },
  portland: { ne: "पोर्टल्यान्ड", hi: "पोर्टलैंड" },
  memphis: { ne: "मेम्फिस", hi: "मेम्फिस" },
  baltimore: { ne: "बाल्टिमोर", hi: "बाल्टीमोर" },
  milwaukee: { ne: "मिलवाकी", hi: "मिल्वौकी" },
  albuquerque: { ne: "अल्बुकर्क", hi: "अल्बुकर्क" },
  tucson: { ne: "टक्सन", hi: "टकसन" },
  fresno: { ne: "फ्रेस्नो", hi: "फ्रेस्नो" },
  sacramento: { ne: "स्याक्रामेन्टो", hi: "सैक्रामेंटो" },
  atlanta: { ne: "एटलान्टा", hi: "अटलांटा" },
  miami: { ne: "मियामी", hi: "मियामी" },
  minneapolis: { ne: "मिनियापोलिस", hi: "मिनियापोलिस" },
  pittsburgh: { ne: "पिट्सबर्ग", hi: "पिट्सबर्ग" },
  "kansas city": { ne: "क्यान्सास सिटी", hi: "कैनसस सिटी" },
  "st. louis": { ne: "सेन्ट लुइस", hi: "सेंट लुइस" },
  "saint louis": { ne: "सेन्ट लुइस", hi: "सेंट लुइस" },
  kathmandu: { ne: "काठमाडौं", hi: "काठमांडू" },
};

const WORDS: Record<string, { ne: string; hi: string }> = {
  new: { ne: "न्यु", hi: "न्यू" },
  los: { ne: "लस", hi: "लॉस" },
  san: { ne: "सान", hi: "सैन" },
  saint: { ne: "सेन्ट", hi: "सेंट" },
  st: { ne: "सेन्ट", hi: "सेंट" },
  fort: { ne: "फोर्ट", hi: "फोर्ट" },
  mount: { ne: "माउन्ट", hi: "माउंट" },
  north: { ne: "नर्थ", hi: "नॉर्थ" },
  south: { ne: "साउथ", hi: "साउथ" },
  east: { ne: "इस्ट", hi: "ईस्ट" },
  west: { ne: "वेस्ट", hi: "वेस्ट" },
  city: { ne: "सिटी", hi: "सिटी" },
  beach: { ne: "बिच", hi: "बीच" },
  park: { ne: "पार्क", hi: "पार्क" },
  lake: { ne: "लेक", hi: "लेक" },
  springs: { ne: "स्प्रिङ्स", hi: "स्प्रिंग्स" },
  heights: { ne: "हाइट्स", hi: "हाइट्स" },
};

const SUFFIXES: [string, { ne: string; hi: string }][] = [
  ["borough", { ne: "बरो", hi: "बरो" }],
  ["chester", { ne: "चेस्टर", hi: "चेस्टर" }],
  ["burgh", { ne: "बर्ग", hi: "बर्ग" }],
  ["ville", { ne: "भिल", hi: "विल" }],
  ["field", { ne: "फिल्ड", hi: "फील्ड" }],
  ["wood", { ne: "वुड", hi: "वुड" }],
  ["ford", { ne: "फोर्ड", hi: "फोर्ड" }],
  ["port", { ne: "पोर्ट", hi: "पोर्ट" }],
  ["mouth", { ne: "माउथ", hi: "माउथ" }],
  ["land", { ne: "ल्याण्ड", hi: "लैंड" }],
  ["burg", { ne: "बर्ग", hi: "बर्ग" }],
  ["town", { ne: "टाउन", hi: "टाउन" }],
  ["ton", { ne: "टन", hi: "टन" }],
  ["ham", { ne: "हम", hi: "हम" }],
];

const DIGRAPHS: [string, string, string?][] = [
  ["tch", "च"],
  ["sch", "श"],
  ["sh", "श"],
  ["ch", "च"],
  ["th", "थ"],
  ["ph", "फ"],
  ["gh", "घ"],
  ["kh", "ख"],
  ["wh", "ह्व"],
  ["ck", "क"],
  ["qu", "क्व"],
  ["ng", "ङ"],
  ["ee", "ई", "ी"],
  ["oo", "ऊ", "ू"],
  ["ai", "ऐ", "ै"],
  ["ay", "ए", "े"],
  ["ey", "ई", "ी"],
  ["oa", "ओ", "ो"],
  ["ou", "औ", "ौ"],
  ["ow", "ओ", "ो"],
  ["au", "औ", "ौ"],
];

const CONS: Record<string, string> = {
  b: "ब", c: "क", d: "ड", f: "फ", g: "ग", h: "ह", j: "ज", k: "क",
  l: "ल", m: "म", n: "न", p: "प", q: "क", r: "र", s: "स", t: "ट",
  v: "भ", w: "व", x: "क्स", y: "य", z: "ज",
};

const VOWEL: Record<string, [string, string]> = {
  a: ["अ", ""],
  e: ["ए", "े"],
  i: ["इ", "ि"],
  o: ["ओ", "ो"],
  u: ["उ", "ु"],
};

function keyOf(value: string) {
  return value.trim().toLowerCase().replace(/[.'’]/g, "").replace(/\s+/g, " ");
}

function soft(word: string, index: number) {
  const next = word[index + 1] || "";
  return next === "e" || next === "i" || next === "y";
}

function transliterateWord(raw: string, lang: LangName): string {
  const known = CITY_NAMES[keyOf(raw)] ?? WORDS[keyOf(raw)];
  if (known) return known[lang];
  let word = raw.toLowerCase().replace(/[^a-z]/g, "");
  if (!word) return raw;
  if (word.length > 3 && word.endsWith("e") && !/[aeiou]e$/.test(word) && !word.endsWith("le")) {
    word = word.slice(0, -1);
  }
  for (const [suffix, names] of SUFFIXES) {
    if (word.length > suffix.length + 1 && word.endsWith(suffix)) {
      return transliterateWord(word.slice(0, -suffix.length), lang) + names[lang];
    }
  }
  let out = "";
  let index = 0;
  let prevCons = false;
  while (index < word.length) {
    const digraph = DIGRAPHS.find(([latin]) => word.startsWith(latin, index));
    if (digraph) {
      const [latin, independent, matra] = digraph;
      if (matra !== undefined) {
        out += prevCons ? matra : independent;
        prevCons = false;
      } else {
        if (prevCons) out += "्";
        out += independent;
        prevCons = true;
      }
      index += latin.length;
      continue;
    }
    const letter = word[index];
    if (VOWEL[letter]) {
      if (letter === "u" && prevCons && index > 0 && index < word.length - 1 && !VOWEL[word[index + 1] || ""]) {
        prevCons = false;
        index += 1;
        continue;
      }
      const [independent, matra] = VOWEL[letter];
      out += prevCons ? matra : independent;
      prevCons = false;
      index += 1;
      continue;
    }
    if (letter === "y" && index === word.length - 1) {
      out += prevCons ? "ी" : "ई";
      prevCons = false;
      index += 1;
      continue;
    }
    let consonant = CONS[letter] || letter;
    if (letter === "c") consonant = soft(word, index) ? "स" : "क";
    if (letter === "g" && soft(word, index)) consonant = "ज";
    if (prevCons) out += "्";
    out += consonant;
    prevCons = true;
    index += 1;
  }
  return out;
}

export function hasDevanagari(value: string) {
  return /[\u0900-\u097F]/.test(value);
}

export function transliterateCityName(name: string, lang: LangName) {
  const known = CITY_NAMES[keyOf(name)];
  if (known) return known[lang];
  return name
    .split(/(\s+|-)/)
    .map((part) => (/^[A-Za-z.'’]+$/.test(part) ? transliterateWord(part, lang) : part))
    .join("");
}

export function cityExamplePlaceholder(cityName: string, lang: "en" | "ne" | "hi") {
  if (!cityName) return "";
  if (lang === "en") return `e.g. ${cityName}`;
  return `उदा. ${cityName}`;
}
