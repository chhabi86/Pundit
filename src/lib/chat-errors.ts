import { isLang, LANG_COOKIE, type Lang } from "./site";

const COPY = {
  signIn: {
    en: "Please sign in.",
    ne: "कृपया साइन इन गर्नुहोस्।",
    hi: "कृपया साइन इन करें।",
  },
  premium: {
    en: "Detailed kundli access is required for chat.",
    ne: "कुराकानीका लागि विस्तृत कुण्डली पहुँच चाहिन्छ।",
    hi: "बातचीत के लिए विस्तृत कुंडली की पहुँच चाहिए।",
  },
  birthFirst: {
    en: "Enter your birth details first.",
    ne: "पहिले जन्म विवरण भर्नुहोस्।",
    hi: "पहले जन्म विवरण भरें।",
  },
  question: {
    en: "Enter a question of at most 1,000 characters.",
    ne: "बढीमा १,००० अक्षरको प्रश्न लेख्नुहोस्।",
    hi: "अधिकतम १,००० अक्षर का प्रश्न लिखें।",
  },
  notConfigured: {
    en: "Chat is not configured yet.",
    ne: "कुराकानी अझै सेट भएको छैन।",
    hi: "बातचीत अभी सेट नहीं हुई है।",
  },
  tooManyMessages: {
    en: "Too many messages. Please try again later.",
    ne: "धेरै सन्देश आए। पछि फेरि प्रयास गर्नुहोस्।",
    hi: "बहुत संदेश आए। बाद में फिर प्रयास करें।",
  },
  tooManyRequests: {
    en: "Too many requests. Please try again later.",
    ne: "धेरै अनुरोध आए। पछि फेरि प्रयास गर्नुहोस्।",
    hi: "बहुत अनुरोध आए। बाद में फिर प्रयास करें।",
  },
  tooManyAttempts: {
    en: "Too many attempts. Please try again later.",
    ne: "धेरै पटक प्रयास भयो। पछि फेरि प्रयास गर्नुहोस्।",
    hi: "बहुत बार प्रयास हुआ। बाद में फिर प्रयास करें।",
  },
  reviewTooManyAttempts: {
    en: "Too many attempts, try again in a few minutes",
    ne: "धेरै पटक प्रयास भयो, केही मिनेटपछि फेरि प्रयास गर्नुहोस्",
    hi: "बहुत बार प्रयास हुआ, कुछ मिनट बाद फिर प्रयास करें",
  },
  credits: {
    en: "AI credits are unavailable. Check billing for the configured chat provider.",
    ne: "एआई क्रेडिट उपलब्ध छैन। च्याट सेवाको बिलिङ जाँच गर्नुहोस्।",
    hi: "एआई क्रेडिट उपलब्ध नहीं है। चैट सेवा की बिलिंग जाँचें।",
  },
  auth: {
    en: "AI authentication failed. Check the configured chat API key.",
    ne: "एआई प्रमाणीकरण असफल भयो। च्याट कुञ्जी जाँच गर्नुहोस्।",
    hi: "एआई प्रमाणीकरण असफल रहा। चैट कुंजी जाँचें।",
  },
  model: {
    en: "The configured AI model is unavailable. Check the model setting.",
    ne: "सेट गरिएको एआई मोडेल उपलब्ध छैन। मोडेल सेटिङ जाँच गर्नुहोस्।",
    hi: "सेट किया गया एआई मॉडल उपलब्ध नहीं है। मॉडल सेटिंग जाँचें।",
  },
  rejected: {
    en: "The AI service rejected the chat request. Check the model name and request settings.",
    ne: "एआई सेवाले कुराकानी अस्वीकार गर्‍यो। मोडेल र अनुरोध सेटिङ जाँच गर्नुहोस्।",
    hi: "एआई सेवा ने बातचीत अस्वीकार की। मॉडल और अनुरोध सेटिंग जाँचें।",
  },
  rateLimit: {
    en: "The AI service rate limit was reached. Please try again later.",
    ne: "एआई सेवाको सीमा पुग्यो। पछि फेरि प्रयास गर्नुहोस्।",
    hi: "एआई सेवा की सीमा पूरी हो गई। बाद में फिर प्रयास करें।",
  },
  timeout: {
    en: "The AI service timed out. Please try again.",
    ne: "एआई सेवाले समयमै जवाफ दिएन। पुनः प्रयास गर्नुहोस्।",
    hi: "एआई सेवा ने समय पर उत्तर नहीं दिया। फिर प्रयास करें।",
  },
  failed: {
    en: "The answer could not be generated. Please try again.",
    ne: "जवाफ बनाउन सकिएन। पुनः प्रयास गर्नुहोस्।",
    hi: "उत्तर नहीं बन सका। फिर प्रयास करें।",
  },
  jobMissing: {
    en: "Chat job not found.",
    ne: "कुराकानीको काम भेटिएन।",
    hi: "बातचीत का काम नहीं मिला।",
  },
  email: {
    en: "Enter a valid email address.",
    ne: "मान्य इमेल ठेगाना लेख्नुहोस्।",
    hi: "मान्य ईमेल पता लिखें।",
  },
  code: {
    en: "Enter your email and six-digit code.",
    ne: "इमेल र ६ अंकको कोड लेख्नुहोस्।",
    hi: "ईमेल और ६ अंकों का कोड लिखें।",
  },
  badCode: {
    en: "The code is invalid or expired.",
    ne: "कोड मिलेन वा म्याद सकियो।",
    hi: "कोड गलत है या समय समाप्त हो गया।",
  },
  consent: {
    en: "Please consent to the described data use.",
    ne: "बताइएको डाटा प्रयोगमा सहमति दिनुहोस्।",
    hi: "बताए गए डेटा उपयोग के लिए सहमति दें।",
  },
  chart: {
    en: "The chart could not be calculated.",
    ne: "कुण्डली गणना गर्न सकिएन।",
    hi: "कुंडली की गणना नहीं हो सकी।",
  },
  birthInvalid: {
    en: "Enter a valid birth date and time.",
    ne: "मान्य जन्म मिति र समय लेख्नुहोस्।",
    hi: "मान्य जन्म तिथि और समय लिखें।",
  },
  place: {
    en: "Choose a listed birthplace.",
    ne: "सूचीमा भएको जन्मस्थान छान्नुहोस्।",
    hi: "सूची में दिया जन्मस्थान चुनें।",
  },
  future: {
    en: "The birth date cannot be in the future.",
    ne: "जन्म मिति भविष्यको हुन सक्दैन।",
    hi: "जन्म तिथि भविष्य की नहीं हो सकती।",
  },
  ambiguous: {
    en: "This local birth time is ambiguous or does not exist due to a time-zone change. Please contact a Jyotish.",
    ne: "समय क्षेत्र परिवर्तनले यो जन्म समय दोहोरिन्छ वा आउँदैन। ज्योतिषीसँग सम्पर्क गर्नुहोस्।",
    hi: "समय क्षेत्र बदलने से यह जन्म समय दोहराता है या आता नहीं। ज्योतिषी से संपर्क करें।",
  },
} as const;

export type ChatErrorKey = keyof typeof COPY;

export function chatError(lang: Lang, key: ChatErrorKey) {
  return COPY[key][lang];
}

export function chatRequestLang(request: Request, posted?: unknown): Lang {
  if (typeof posted === "string" && isLang(posted)) return posted;
  try {
    const requested = new URL(request.url).searchParams.get("lang");
    if (isLang(requested)) return requested;
  } catch {
    // The request URL is only used to read the page language.
  }
  const cookie = (request.headers.get("cookie") ?? "").split(";").map((part) => part.trim())
    .find((part) => part.startsWith(`${LANG_COOKIE}=`))?.slice(LANG_COOKIE.length + 1) ?? "";
  return isLang(cookie) ? cookie : "en";
}

export function localizeChartError(lang: Lang, message: string) {
  if (message === COPY.birthInvalid.en) return chatError(lang, "birthInvalid");
  if (message === COPY.place.en) return chatError(lang, "place");
  if (message === COPY.future.en) return chatError(lang, "future");
  if (message === COPY.ambiguous.en) return chatError(lang, "ambiguous");
  return chatError(lang, "chart");
}
