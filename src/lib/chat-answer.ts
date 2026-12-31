import { analyzeChart, GRAHA_LABEL, type Dignity } from "./jyotish/chat-analysis";
import { DASHA_PHALA } from "./jyotish/jyotih-sara-sections";
import { replyLanguage, resolveQuestion, type ChatChartFacts, type ChatTurn } from "./chat-context";
import type { Lang } from "./site";

const DIGNITY_EN: Record<Dignity, string> = {
  uchcha: "exalted",
  neecha: "debilitated",
  swa: "in its own sign",
  moolatrikona: "in moolatrikona",
  mitra: "in a friend's sign",
  sama: "in a neutral sign",
  shatru: "in an enemy sign",
  node: "placed without a friendship dignity in the book's seven-graha table",
};
const DIGNITY_NE: Record<Dignity, string> = {
  uchcha: "उच्च",
  neecha: "नीच",
  swa: "स्वगृह",
  moolatrikona: "मूलत्रिकोण",
  mitra: "मित्र राशि",
  sama: "सम राशि",
  shatru: "शत्रु राशि",
  node: "सातवटा ग्रहको मैत्री तालिकाबाहिर",
};

function dignityWord(dignity: Dignity, lang: Lang) {
  return lang === "en" ? DIGNITY_EN[dignity] : DIGNITY_NE[dignity];
}

function grahaName(id: string, lang: Lang) {
  const label = GRAHA_LABEL[id as keyof typeof GRAHA_LABEL];
  if (!label) return id;
  return lang === "en" ? label.en : label.ne;
}

export function composeChatAnswer(input: { question: string; history: ChatTurn[]; chart: ChatChartFacts & { lagna?: { id?: string; ne?: string; en?: string } }; lang: Lang }) {
  const lang = replyLanguage(input.question, input.lang);
  const resolved = resolveQuestion(input.question, input.history, input.chart);
  const analysis = analyzeChart(input.chart);
  const dashaQuestion = /dasha|dasa|दशा|महादशा|अन्तर्दशा/i.test(resolved);
  if (dashaQuestion && analysis.dasha.mahadasha && analysis.dasha.antardasha) {
    return { text: dashaAnswer(analysis, lang), sources: [363, 364, 338, 361], analysis };
  }
  if (/lagna|लग्न/i.test(resolved) && analysis.lagna) {
    const lagna = lang === "en" ? analysis.lagna.en : analysis.lagna.ne;
    const text = lang === "en"
      ? `Your lagna is ${lagna}. The Moon is in ${analysis.moonSign}.`
      : `तपाईंको लग्न ${lagna} हो। चन्द्र ${analysis.moonSignNe} राशिमा छ।`;
    return { text, sources: [], analysis };
  }
  const text = lang === "en"
    ? `Your lagna is ${analysis.lagna?.en ?? "not available"}. The current mahadasha is ${grahaName(analysis.dasha.mahadasha?.lord ?? "", lang)} and the antardasha is ${grahaName(analysis.dasha.antardasha?.lord ?? "", lang)}. The searched Jyotih Sara passages do not give a separate result for this question.`
    : `तपाईंको लग्न ${analysis.lagna?.ne ?? ""} हो। हालको महादशा ${grahaName(analysis.dasha.mahadasha?.lord ?? "", lang)} र अन्तर्दशा ${grahaName(analysis.dasha.antardasha?.lord ?? "", lang)} हो। खोजिएका ज्योतिःसार अंशमा यस प्रश्नको छुट्टै फल भेटिएन।`;
  return { text, sources: [], analysis };
}

function dashaAnswer(analysis: ReturnType<typeof analyzeChart>, lang: Lang) {
  const maha = analysis.dasha.mahadasha!;
  const antar = analysis.dasha.antardasha!;
  const mahaPhala = DASHA_PHALA[maha.lord];
  const antarPhala = DASHA_PHALA[antar.lord];
  const mutual = analysis.dasha.mutual;
  if (lang === "en") {
    const relation = mutual === "mitra" || mutual === "swa" ? "natural friends" : mutual === "shatru" ? "natural enemies" : "neutral to each other";
    return [
      `Your current period is ${grahaName(maha.lord, lang)} mahadasha with ${grahaName(antar.lord, lang)} antardasha.`,
      `${grahaName(maha.lord, lang)} is in ${maha.sign}, house ${maha.house} from the lagna and house ${maha.moonHouse} from the Moon, ${dignityWord(maha.dignity, lang)}, and rules house ${maha.lordships.join(" and ")}.`,
      `${grahaName(antar.lord, lang)} is in ${antar.sign}, house ${antar.house} from the lagna and house ${antar.moonHouse} from the Moon, ${dignityWord(antar.dignity, lang)}, and rules house ${antar.lordships.join(" and ")}. The two lords are ${relation}.`,
      `Per Jyotih Sara, ${grahaName(maha.lord, lang)} mahadasha brings ${mahaPhala.en} (p. ${mahaPhala.page}), and ${grahaName(antar.lord, lang)} brings ${antarPhala.en} (p. ${antarPhala.page}).`,
      `The book counts exaltation and own sign as strength and debilitation or an enemy sign as weakness (pp. 338 and 361). Here ${grahaName(maha.lord, lang)} is ${dignityWord(maha.dignity, lang)} and ${grahaName(antar.lord, lang)} is ${dignityWord(antar.dignity, lang)}, so those dasha results are read with that strength.`,
    ].join(" ");
  }
  const relation = mutual === "mitra" || mutual === "swa" ? "स्वाभाविक मित्र" : mutual === "shatru" ? "स्वाभाविक शत्रु" : "परस्पर सम";
  return [
    `अहिले ${grahaName(maha.lord, lang)} को महादशा र ${grahaName(antar.lord, lang)} को अन्तर्दशा चलिरहेको छ।`,
    `${grahaName(maha.lord, lang)} ${maha.signNe} राशिमा, लग्नबाट ${maha.house} भाव र चन्द्रबाट ${maha.moonHouse} भावमा, ${dignityWord(maha.dignity, lang)} मा छ, र ${maha.lordships.join(" र ")} भावको स्वामी हो।`,
    `${grahaName(antar.lord, lang)} ${antar.signNe} राशिमा, लग्नबाट ${antar.house} भाव र चन्द्रबाट ${antar.moonHouse} भावमा, ${dignityWord(antar.dignity, lang)} मा छ, र ${antar.lordships.join(" र ")} भावको स्वामी हो। दुई स्वामी ${relation} छन्।`,
    `ज्योतिःसार अनुसार ${grahaName(maha.lord, lang)} महादशामा ${mahaPhala.ne} हुन्छ (पृ. ${mahaPhala.page}), र ${grahaName(antar.lord, lang)} को अवधिमा ${antarPhala.ne} हुन्छ (पृ. ${antarPhala.page})।`,
    `पुस्तकले उच्च र स्वगृहलाई बल र नीच वा शत्रु राशिलाई कम बल मान्छ (पृ. ३३८ र ३६१)। यहाँ ${grahaName(maha.lord, lang)} ${dignityWord(maha.dignity, lang)} र ${grahaName(antar.lord, lang)} ${dignityWord(antar.dignity, lang)} भएकाले दशाफल यही बलसँग पढिन्छ।`,
  ].join(" ");
}
