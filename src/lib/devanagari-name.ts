const NAMES: Record<string, string> = {
  harisaran: "हरिशरण",
  harisharan: "हरिशरण",
  hari: "हरि",
  saran: "शरण",
  sharan: "शरण",
  sharma: "शर्मा",
  shrestha: "श्रेष्ठ",
  thapa: "थापा",
  gurung: "गुरुङ",
  tamang: "तामाङ",
  rai: "राई",
  limbu: "लिम्बू",
  magar: "मगर",
  poudel: "पौडेल",
  paudel: "पौडेल",
  paudyal: "पौड्याल",
  adhikari: "अधिकारी",
  karki: "कार्की",
  basnet: "बस्नेत",
  bhattarai: "भट्टराई",
  acharya: "आचार्य",
  joshi: "जोशी",
  pandey: "पाण्डे",
  panday: "पाण्डे",
  pandit: "पण्डित",
  bajgai: "बजगाई",
  bajgain: "बजगाईं",
  ram: "राम",
  sita: "सीता",
  gita: "गीता",
  geeta: "गीता",
  krishna: "कृष्ण",
  bishnu: "विष्णु",
  vishnu: "विष्णु",
  suresh: "सुरेश",
  ramesh: "रमेश",
  mahesh: "महेश",
  ganesh: "गणेश",
  laxmi: "लक्ष्मी",
  lakshmi: "लक्ष्मी",
  asha: "आशा",
  anita: "अनिता",
  sunita: "सुनिता",
  rajesh: "राजेश",
  dipak: "दीपक",
  deepak: "दीपक",
  prakash: "प्रकाश",
  binod: "विनोद",
  anil: "अनिल",
  sunil: "सुनिल",
  kamala: "कमला",
  maya: "माया",
  devi: "देवी",
  kumari: "कुमारी",
  bahadur: "बहादुर",
  prasad: "प्रसाद",
  nath: "नाथ",
};

const CONSONANTS: [string, string][] = [
  ["ksh", "क्ष"], ["gya", "ज्ञ"], ["chh", "छ"], ["shh", "ष"],
  ["kh", "ख"], ["gh", "घ"], ["ch", "च"], ["jh", "झ"],
  ["th", "थ"], ["dh", "ध"], ["ph", "फ"], ["bh", "भ"],
  ["sh", "श"], ["ng", "ङ"],
  ["k", "क"], ["g", "ग"], ["c", "क"], ["j", "ज"],
  ["t", "त"], ["d", "द"], ["n", "न"], ["p", "प"],
  ["b", "ब"], ["m", "म"], ["y", "य"], ["r", "र"],
  ["l", "ल"], ["v", "व"], ["w", "व"], ["s", "स"],
  ["h", "ह"], ["f", "फ"], ["z", "ज"], ["q", "क"], ["x", "क्स"],
];

const VOWELS: [string, string, string][] = [
  ["aa", "आ", "ा"], ["ai", "ऐ", "ै"], ["au", "औ", "ौ"],
  ["ee", "ई", "ी"], ["ii", "ई", "ी"], ["oo", "ऊ", "ू"], ["uu", "ऊ", "ू"],
  ["a", "अ", ""], ["i", "इ", "ि"], ["u", "उ", "ु"],
  ["e", "ए", "े"], ["o", "ओ", "ो"],
];

function matchAt(text: string, index: number, table: [string, ...string[]][]) {
  return table.find(([latin]) => text.startsWith(latin, index));
}

function transliterateToken(token: string) {
  const known = NAMES[token.toLowerCase()];
  if (known) return known;
  const lower = token.toLowerCase();
  let out = "";
  let index = 0;
  while (index < lower.length) {
    const vowel = matchAt(lower, index, VOWELS);
    if (vowel) {
      out += vowel[1];
      index += vowel[0].length;
      continue;
    }
    const consonant = matchAt(lower, index, CONSONANTS);
    if (!consonant) {
      out += token[index];
      index += 1;
      continue;
    }
    index += consonant[0].length;
    const nextVowel = matchAt(lower, index, VOWELS);
    if (!nextVowel) {
      out += consonant[1];
      if (index < lower.length) out += "्";
      continue;
    }
    const matra = nextVowel[0] === "a" && index + 1 === lower.length ? "ा" : nextVowel[2];
    out += consonant[1] + matra;
    index += nextVowel[0].length;
  }
  return out;
}

export function cheenaDisplayName(name: string, devanagari: boolean) {
  const trimmed = name.trim();
  if (!devanagari || !trimmed) return trimmed;
  if (/[\u0900-\u097F]/.test(trimmed)) return trimmed;
  return trimmed.split(/(\s+)/).map((part) => (/^\s+$/.test(part) ? part : transliterateToken(part))).join("");
}
