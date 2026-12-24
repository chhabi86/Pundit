import type { RashiId } from "./rashis";

type Bank = Record<RashiId, { en: string[]; ne: string[] }>;

export const OPENINGS_EN = [
  "The day asks for a steady pace rather than a sudden turn.",
  "A quieter confidence serves you better than a public display.",
  "Today rewards preparation that was done without an audience.",
  "Listen for the second conversation, not only the first impression.",
  "Small corrections made early will save a larger repair later.",
  "The chart favours clarity: say what you mean, then keep the promise.",
];

export const OPENINGS_NE = [
  "आजको दिनले अचानक मोडभन्दा स्थिर गति माग्छ।",
  "सार्वजनिक प्रदर्शनभन्दा शान्त आत्मविश्वासले बढी काम गर्छ।",
  "आज दर्शकबिना गरिएको तयारीले फल दिन्छ।",
  "पहिलो छाप मात्र होइन, दोस्रो कुराकानी पनि सुन्नुहोस्।",
  "चाँडै गरिएको सानो सुधारले पछिको ठूलो मर्मत बचाउँछ।",
  "कुण्डलीले स्पष्टता मन पराउँछ: जे भन्नु छ भन्नुहोस्, अनि वचन राख्नुहोस्।",
];

export const CLOSINGS_EN = [
  "Keep one promise to yourself before the evening.",
  "A short walk or a quiet prayer will settle the mind.",
  "Write the next step down so it does not stay only as worry.",
  "Share credit where it is due; it returns as trust.",
  "Rest is part of the work today, not a delay of it.",
  "End the day with gratitude for one ordinary kindness.",
];

export const CLOSINGS_NE = [
  "साँझअघि आफैंसँग गरेको एउटा वचन पूरा गर्नुहोस्।",
  "छोटो हिँडाइ वा शान्त प्रार्थनाले मन स्थिर बनाउँछ।",
  "अर्को कदम लेखेर राख्नुहोस्, चिन्तामै नछोड्नुहोस्।",
  "जसको श्रेय हो उसैलाई दिनुहोस्; त्यो विश्वास बनेर फर्किन्छ।",
  "आज विश्राम कामको हिस्सा हो, ढिलाइ होइन।",
  "एउटा साधारण दयालुपनका लागि कृतज्ञ भएर दिन टुङ्ग्याउनुहोस्।",
];

export const RASHI_BANK: Bank = {
  mesh: {
    en: [
      "Mesh, Mars favours direct speech in work, yet a softer tone at home keeps the day from becoming a contest. Finish the task you already began before opening a new one. Money matters improve when you check the figures twice.",
      "Initiative is available to you, Mesh, but timing matters more than speed. A colleague may need a clear brief. In relationships, ask one honest question and leave room for the answer.",
      "Your courage is useful today if it is aimed at a real obstacle. Avoid arguments that only prove a point. Health responds well to water, regular meals, and an earlier night.",
      "A decision about travel, study, or a new responsibility can move forward. Read the terms before you agree. Family news may ask for patience rather than a quick opinion.",
      "Leadership shows in how you organise the morning. Delegate one detail and keep the main aim in view. An old friend may bring a practical suggestion worth hearing.",
      "Mesh natives do well when energy is spent on craft, not on winning every exchange. Protect your time after midday. A modest expense on learning or tools is better than an impulse purchase.",
    ],
    ne: [
      "मेष, मंगलले काममा सीधा कुरा गर्न साथ दिन्छ, तर घरमा नरम स्वरले दिनलाई होड बनाउँदैन। नयाँ काम खोल्नुअघि सुरु गरेको काम सक्नुहोस्। रकमका कुरा दुई पटक जाँच्दा सुधारिन्छ।",
      "मेष, पहल गर्ने शक्ति छ, तर गतिभन्दा समय महत्त्वपूर्ण छ। सहकर्मीलाई स्पष्ट निर्देशन चाहिन सक्छ। सम्बन्धमा एउटा इमानदार प्रश्न सोध्नुहोस् र उत्तरका लागि ठाउँ छोड्नुहोस्।",
      "आज साहस तब उपयोगी हुन्छ जब त्यो वास्तविक बाधातर्फ लाग्छ। केवल जित प्रमाणित गर्ने विवादबाट बच्नुहोस्। पानी, नियमित भोजन र चाँडो सुत्दा स्वास्थ्यले साथ दिन्छ।",
      "यात्रा, अध्ययन वा नयाँ जिम्मेवारीबारे निर्णय अघि बढ्न सक्छ। सहमत हुनुअघि सर्त पढ्नुहोस्। परिवारको समाचारले छिटो रायभन्दा धैर्य माग्न सक्छ।",
      "बिहान कसरी मिलाउनुहुन्छ त्यसैमा नेतृत्व देखिन्छ। एउटा सानो काम अरूलाई दिनुहोस् र मुख्य लक्ष्य नबिर्सनुहोस्। पुरानो मित्रले सुन्न लायक व्यावहारिक सुझाव ल्याउन सक्छ।",
      "मेष राशिले हरेक कुरा जित्न खोज्नुभन्दा सीपमा ऊर्जा लगाउँदा राम्रो गर्छ। दिउँसोपछि आफ्नो समय जोगाउनुहोस्। सिकाइ वा औजारमा सामान्य खर्च आवेगको किनमेलभन्दा राम्रो हुन्छ।",
    ],
  },
  vrishabh: {
    en: [
      "Vrishabh, Venus steadies money and taste today. Review a household or business expense without guilt, then keep what truly serves comfort and duty. A slow conversation with a partner restores ease.",
      "Patience is your strength, not a delay. Finish paperwork that has been waiting. In love, a practical kindness — a meal, a repaired promise — speaks more clearly than a grand gesture.",
      "The day supports savings and careful purchases. Do not lend what you cannot spare. At work, your reliability is noticed; ask for the time a thorough job requires.",
      "Comfort can become stubbornness if you refuse a useful change. Try one new method in a familiar task. Evening is good for music, food shared slowly, and rest.",
      "A property, payment, or family resource matter benefits from calm records. Speak plainly about what you can offer. Health improves when the neck, throat, and sleep are not ignored.",
      "Vrishabh, hold your values without closing the door on advice. A younger person may see a detail you missed. Keep the afternoon unhurried if you can.",
    ],
    ne: [
      "वृषभ, शुक्रले आज धन र रुचिलाई स्थिर बनाउँछ। घर वा व्यवसायको खर्च दोषबिना हेर्नुहोस्, अनि साँचो सुविधा र कर्तव्यमा काम लाग्ने राख्नुहोस्। साथीसँग बिस्तारै कुरा गर्दा सहजता फर्किन्छ।",
      "धैर्य तपाईंको बल हो, ढिलाइ होइन। पर्खिरहेको कागजपत्र सक्नुहोस्। प्रेममा व्यावहारिक दया — भोजन, पूरा गरिएको वचन — ठूलो देखावाभन्दा स्पष्ट बोल्छ।",
      "आज बचत र सोचिएको किनमेललाई साथ छ। नभ्याउने कुरा नदिनुहोस्। काममा तपाईंको भरपर्दोपन देखिन्छ; राम्रो कामका लागि चाहिने समय माग्नुहोस्।",
      "उपयोगी परिवर्तन अस्वीकार गर्दा सुविधा जिद्दी बन्न सक्छ। परिचित काममा एउटा नयाँ तरिका अपनाउनुहोस्। साँझ संगीत, बिस्तारै बाँडिएको भोजन र विश्रामका लागि राम्रो छ।",
      "सम्पत्ति, भुक्तानी वा पारिवारिक स्रोतको कुरा शान्त अभिलेखले सुधार्छ। दिन सक्ने कुरा स्पष्ट भन्नुहोस्। घाँटी, स्वर र निद्रा नबेवास्ता गर्दा स्वास्थ्य सुध्रिन्छ।",
      "वृषभ, मूल्य नछोडी सल्लाहका लागि ढोका खुला राख्नुहोस्। कान्छो व्यक्तिले तपाईंले छुटाएको कुरा देख्न सक्छ। सकिन्छ भने दिउँसो हतार नगर्नुहोस्।",
    ],
  },
  mithun: {
    en: [
      "Mithun, Mercury sharpens conversation. Write the message before you send it, and confirm the time of a meeting. Curiosity helps study and trade; gossip does not.",
      "Two tasks compete for attention. Choose the one with a deadline and give it a full hour. A sibling or neighbour may bring news that needs a calm reply.",
      "Your wit opens doors today, especially in teaching, sales, or writing. Keep promises small enough to keep. The nervous system asks for fewer screens after dusk.",
      "A short journey or a new contact can be useful. Ask practical questions about cost and timing. In partnership, explain your plan instead of assuming it is understood.",
      "Mithun, gather facts before you change your mind in public. Notes taken now will save confusion later. A kind word to someone who feels overlooked costs little.",
      "Ideas arrive quickly; completion is the rarer gift. Close one loop before lunch. Money conversations go better with a written figure than a remembered one.",
    ],
    ne: [
      "मिथुन, बुधले कुराकानी तिखार्छ। पठाउनुअघि सन्देश लेख्नुहोस् र भेटको समय पुष्टि गर्नुहोस्। जिज्ञासाले पढाइ र व्यापारमा मद्दत गर्छ; हल्लाले गर्दैन।",
      "दुई कामले ध्यान तान्छन्। म्याद भएको काम छानेर पूरा एक घण्टा दिनुहोस्। दाजुभाइ दिदीबहिनी वा छिमेकीले शान्त उत्तर चाहिने समाचार ल्याउन सक्छ।",
      "आज तपाईंको बुद्धिले ढोका खोल्छ, विशेष गरी पढाउने, बेच्ने वा लेख्ने काममा। पूरा गर्न सकिने सानो वचन राख्नुहोस्। साँझपछि कम स्क्रिनले स्नायुलाई आराम दिन्छ।",
      "छोटो यात्रा वा नयाँ सम्पर्क उपयोगी हुन सक्छ। खर्च र समयबारे व्यावहारिक प्रश्न सोध्नुहोस्। साझेदारीमा योजना बुझियो भन्ठान्नुको सट्टा बुझाउनुहोस्।",
      "मिथुन, सार्वजनिक रूपमा मन बदल्नुअघि तथ्य जम्मा गर्नुहोस्। अहिले लेखेको टिपोटले पछिको अन्योल बचाउँछ। बेवास्तामा परेको व्यक्तिलाई मीठो शब्द सस्तो पर्छ।",
      "विचार छिटो आउँछन्; पूरा गर्नु दुर्लभ उपहार हो। दिउँसोअघि एउटा काम बन्द गर्नुहोस्। धनको कुरा सम्झिएको अंकभन्दा लेखिएको अंकमा राम्रो हुन्छ।",
    ],
  },
  kark: {
    en: [
      "Kark, the Moon asks you to tend the home before the outer world. A family matter softens if you listen first. Work goes well when the room and the papers are in order.",
      "Feelings are informative today, not a command. Name what you need, then take one practical step. Food cooked simply and sleep taken on time protect your strength.",
      "Care for others is natural to you; include yourself in that care. A parent or elder may need a call. At work, protect a private boundary without becoming distant.",
      "Memory and intuition are strong. Use them to finish a domestic or property detail. Avoid replaying an old hurt after sunset; write it down and set it aside.",
      "Kark, hospitality can restore a strained bond. Keep the gathering small. A financial worry eases when you separate what is urgent from what is only familiar.",
      "The day favours quiet loyalty. Show up for someone who has shown up for you. Creative work done near water, or with a calm playlist, carries unusual warmth.",
    ],
    ne: [
      "कर्कट, चन्द्रमाले बाहिरी संसारअघि घर सम्हाल्न भन्छ। पहिले सुने परिवारको कुरा नरम हुन्छ। कोठा र कागज मिलाउँदा काम राम्रो हुन्छ।",
      "आज भावना जानकारी हो, आदेश होइन। के चाहिन्छ भन्नुहोस्, अनि एउटा व्यावहारिक कदम चाल्नुहोस्। साधारण भोजन र समयमै निद्राले बल जोगाउँछ।",
      "अरूको हेरचाह तपाईंको स्वभाव हो; त्यसमा आफूलाई पनि राख्नुहोस्। आमाबुबा वा ठूलाबडालाई फोन चाहिन सक्छ। काममा टाढा नभई निजी सीमा जोगाउनुहोस्।",
      "सम्झना र अन्तरबोध बलियो छ। घर वा सम्पत्तिको एउटा कुरा सक्न तिनको प्रयोग गर्नुहोस्। सूर्यास्तपछि पुरानो चोट नदोहोर्‍याउनुहोस्; लेखेर पन्छाउनुहोस्।",
      "कर्कट, आतिथ्यले तनाव भएको सम्बन्ध सुधार्न सक्छ। भेट सानो राख्नुहोस्। जरुरी र केवल परिचित चिन्ता छुट्याउँदा आर्थिक फिक्री हलुका हुन्छ।",
      "आज शान्त निष्ठा अनुकूल छ। जसले तपाईंलाई साथ दियो उसलाई साथ दिनुहोस्। पानीनजिक वा शान्त संगीतमा गरिएको सिर्जनात्मक काममा असामान्य न्यानोपन हुन्छ।",
    ],
  },
  singh: {
    en: [
      "Singh, the Sun supports dignified visibility. Present your work cleanly and let the result speak. Praise is welcome; do not chase it past the point of grace.",
      "A leadership moment may arrive in a meeting or a family decision. Invite other views before you conclude. Generosity today builds loyalty that lasts longer than applause.",
      "Creative confidence is high. Finish a draft, a design, or a performance note. Romance benefits from attention that is warm and undistracted.",
      "Pride can hide a useful correction. Accept one piece of feedback without defending the whole record. Health likes sunlight, posture, and a heart that is not rushed.",
      "Singh, organise people around a shared aim rather than around your mood. A child or younger colleague may need encouragement more than instruction.",
      "Spend on quality, not on display. An old ambition deserves a fresh timetable. Evening is better for celebration in private than for proving a point in public.",
    ],
    ne: [
      "सिंह, सूर्यले मर्यादित उपस्थितिलाई साथ दिन्छ। काम सफा प्रस्तुत गर्नुहोस् र नतिजालाई बोल्न दिनुहोस्। प्रशंसा स्वागतयोग्य छ; शोभा नाघेर त्यसको पछि नलाग्नुहोस्।",
      "बैठक वा पारिवारिक निर्णयमा नेतृत्वको क्षण आउन सक्छ। निष्कर्षअघि अरूको कुरा सुन्नुहोस्। आजको उदारताले तालीभन्दा लामो टिक्ने निष्ठा बनाउँछ।",
      "सिर्जनात्मक आत्मविश्वास उच्च छ। मस्यौदा, डिजाइन वा प्रस्तुतिको टिपोट सक्नुहोस्। न्यानो र ध्यान नबाँडिएको साथले प्रेमलाई फाइदा गर्छ।",
      "अभिमानले उपयोगी सुधार लुकाउन सक्छ। पूरा इतिहास नबचाई एउटा सुझाव स्वीकार गर्नुहोस्। घाम, आसन र हतार नभएको मुटुले स्वास्थ्यलाई मन पराउँछ।",
      "सिंह, मानिसलाई आफ्नो मुड होइन साझा लक्ष्य वरिपरि मिलाउनुहोस्। बालक वा कान्छो सहकर्मीलाई निर्देशनभन्दा हौसला चाहिन सक्छ।",
      "देखावा होइन गुणस्तरमा खर्च गर्नुहोस्। पुरानो महत्वाकांक्षालाई नयाँ समयतालिका चाहिन्छ। सार्वजनिक प्रमाणभन्दा निजी उत्सव साँझका लागि राम्रो छ।",
    ],
  },
  kanya: {
    en: [
      "Kanya, Mercury favours careful work. Edit the document, check the medicine list, or tidy the accounts. Precision today prevents a larger correction tomorrow.",
      "Service is your gift; perfection is not required for the gift to count. Help where you can, and leave one small flaw unchased. Digestion and routine repay attention.",
      "A health, study, or office detail needs a second look. Ask a clear question rather than assuming an error. Colleagues trust your notes if they arrive on time.",
      "Kanya, worry shrinks when it is turned into a list with three items only. Complete the first before noon. A quiet evening restores the mind better than more analysis.",
      "Skill in sorting, repairing, or explaining is in demand. Offer it without apology. In relationships, practical help is affection; say so if words are also needed.",
      "Keep the workspace simple. One improved habit — water, stretching, or an earlier start — matters more than a new system. Money leaks are often small and repeated.",
    ],
    ne: [
      "कन्या, बुधले होसियार कामलाई साथ दिन्छ। कागज सम्पादन गर्नुहोस्, औषधिको सूची जाँच्नुहोस्, वा हिसाब मिलाउनुहोस्। आजको शुद्धताले भोलिको ठूलो सुधार बचाउँछ।",
      "सेवा तपाईंको उपहार हो; उपहार गन्न पूर्णता चाहिँदैन। सक्ने ठाउँमा मद्दत गर्नुहोस् र एउटा सानो कमी नखोज्नुहोस्। पाचन र दिनचर्याले ध्यानको फल दिन्छ।",
      "स्वास्थ्य, पढाइ वा कार्यालयको एउटा कुरा फेरि हेर्नुपर्छ। गल्ती मान्नुको सट्टा स्पष्ट प्रश्न सोध्नुहोस्। समयमै आएको टिपोटमा सहकर्मीले विश्वास गर्छन्।",
      "कन्या, चिन्तालाई तीन मात्र बुँदाको सूची बनाए सानो हुन्छ। दिउँसोअघि पहिलो पूरा गर्नुहोस्। थप विश्लेषणभन्दा शान्त साँझले मन फर्काउँछ।",
      "छुट्याउने, मर्मत गर्ने वा बुझाउने सीपको माग छ। माफी नमागी त्यो दिनुहोस्। सम्बन्धमा व्यावहारिक मद्दत स्नेह हो; शब्द पनि चाहिन्छ भने भन्नुहोस्।",
      "काम गर्ने ठाउँ सरल राख्नुहोस्। पानी, तन्काइ वा चाँडो सुरुवात जस्तो एउटा सुधारिएको बानी नयाँ प्रणालीभन्दा महत्त्वपूर्ण छ। धन प्रायः सानो र दोहोरिने चुहावटबाट जान्छ।",
    ],
  },
  tula: {
    en: [
      "Tula, Venus asks for balance in agreements. Read both sides of a proposal and name what fairness looks like to you. Beauty in the room — light, order, a flower — helps the mind decide.",
      "Partnership matters come forward. A compromise is wise if it does not erase your need. Social plans are pleasant; leave one evening unscheduled.",
      "Diplomacy is useful at work today. Translate a tense point into a shared aim. Avoid agreeing only to keep the peace if the cost will return later.",
      "Tula, aesthetics and justice meet in small choices: how you speak to staff, how you split a bill, how you keep a promise. Choose the graceful and accurate path.",
      "A contract, introduction, or artistic collaboration can move. Confirm names, dates, and shares in writing. Rest the kidneys and the lower back with water and gentle movement.",
      "Harmony is not the same as silence. Say the kind truth early. An invitation may bring a useful contact; arrive on time and listen more than you perform.",
    ],
    ne: [
      "तुला, शुक्रले सम्झौतामा सन्तुलन माग्छ। प्रस्तावका दुवै पक्ष पढ्नुहोस् र न्याय तपाईंका लागि के हो भन्नुहोस्। कोठाको सुन्दरता — उज्यालो, क्रम, एउटा फूल — ले मनलाई निर्णय गर्न मद्दत गर्छ।",
      "साझेदारीका कुरा अघि आउँछन्। तपाईंको आवश्यकता नमेट्ने सम्झौता बुद्धिमानी हो। सामाजिक योजना रमाइला छन्; एउटा साँझ खाली राख्नुहोस्।",
      "आज काममा कूटनीति उपयोगी छ। तनावको बुँदालाई साझा लक्ष्यमा बदल्नुहोस्। पछि मूल्य फर्किने भए शान्ति राख्न मात्र सहमति नदिनुहोस्।",
      "तुला, साना छनोटमा सौन्दर्य र न्याय भेटिन्छन्: कर्मचारीसँग कसरी बोल्नुहुन्छ, बिल कसरी बाँड्नुहुन्छ, वचन कसरी राख्नुहुन्छ। शालीन र सही बाटो छान्नुहोस्।",
      "सम्झौता, परिचय वा कलात्मक सहकार्य अघि बढ्न सक्छ। नाम, मिति र हिस्सा लेखेर पुष्टि गर्नुहोस्। पानी र हलुका चालले मिर्गौला र कम्मरलाई आराम दिन्छ।",
      "मेलमिलाप मौनता होइन। दयालु सत्य चाँडै भन्नुहोस्। निमन्त्रणाले उपयोगी सम्पर्क ल्याउन सक्छ; समयमै पुग्नुहोस् र प्रदर्शनभन्दा बढी सुन्नुहोस्।",
    ],
  },
  vrishchik: {
    en: [
      "Vrishchik, Mars and the deeper waters favour research, repair, and honest privacy. Do not force a confession. Ask one precise question and watch what is done, not only what is said.",
      "Intensity is useful when it is aimed at a problem you can actually change. Release a suspicion that has no evidence. Shared money or a joint duty needs a calm record.",
      "Transformation today is quiet: end a habit, close an account, or forgive a debt of attention. Health improves when sleep is protected from late argument.",
      "Vrishchik, loyalty is your strength. Offer it where it is returned. At work, confidential information should stay confidential. A private conversation after dusk can heal more than a public one.",
      "Courage to look beneath the surface helps a medical, legal, or emotional matter. Seek a qualified second view if the stakes are high. Do not carry another person’s secret as if it were a burden you earned.",
      "Desire and discipline can work together. Choose the commitment that still feels true in the morning. A simple meal and an early night restore more than another hour of analysis.",
    ],
    ne: [
      "वृश्चिक, मंगल र गहिरो जलले अनुसन्धान, मर्मत र इमानदार गोपनीयतालाई साथ दिन्छ। स्वीकारोक्ति जबरजस्ती नगर्नुहोस्। एउटा सटीक प्रश्न सोध्नुहोस् र भनिएको मात्र होइन गरिएको हेर्नुहोस्।",
      "साँच्चै बदल्न सकिने समस्यातर्फ लाग्दा तीव्रता उपयोगी हुन्छ। प्रमाण नभएको शंका छोड्नुहोस्। साझा धन वा संयुक्त कर्तव्यलाई शान्त अभिलेख चाहिन्छ।",
      "आजको परिवर्तन शान्त छ: एउटा बानी छोड्नुहोस्, खाता बन्द गर्नुहोस्, वा ध्यानको ऋण क्षमा गर्नुहोस्। रातिको विवादबाट निद्रा जोगाउँदा स्वास्थ्य सुध्रिन्छ।",
      "वृश्चिक, निष्ठा तपाईंको बल हो। जहाँ फर्किन्छ त्यहाँ दिनुहोस्। काममा गोप्य जानकारी गोप्य नै रहोस्। साँझपछिको निजी कुराकानीले सार्वजनिकभन्दा बढी निको पार्न सक्छ।",
      "सतहमुनि हेर्ने साहसले चिकित्सा, कानुनी वा भावनात्मक कुरामा मद्दत गर्छ। दाउ ठूलो भए योग्य दोस्रो राय लिनुहोस्। अर्काको गोप्य कुरा आफूले कमाएको बोझजस्तो नबोक्नुहोस्।",
      "इच्छा र अनुशासन सँगै काम गर्न सक्छन्। बिहान पनि सत्य लाग्ने प्रतिबद्धता छान्नुहोस्। साधारण भोजन र चाँडो सुताइले अर्को घण्टाको विश्लेषणभन्दा बढी फर्काउँछ।",
    ],
  },
  dhanu: {
    en: [
      "Dhanu, Jupiter widens the view. Study, travel plans, teaching, or a conversation with a mentor can open a door. Keep optimism tied to a date and a first step.",
      "Truth-telling is natural to you; add tact today. A long message may need a shorter version. Outdoor air and a change of scene restore faith.",
      "A legal, academic, or publishing matter benefits from a clear outline. Do not promise a journey you have not costed. Generosity is blessed when it stays within means.",
      "Dhanu, faith grows through practice, not only through hope. Keep a morning prayer or a page of reading. Friends from another place may bring useful news.",
      "Adventure is welcome if the household is not left untended. Share the plan with those who keep the home. In work, aim at the larger purpose and finish the near task.",
      "The day favours teachers, guides, and anyone willing to learn in public. Ask the question that feels slightly too large. Evening is good for stories, scripture, or a long walk.",
    ],
    ne: [
      "धनु, बृहस्पतिले दृष्टि फराकिलो बनाउँछ। अध्ययन, यात्रा योजना, शिक्षण वा गुरुसँगको कुराकानीले ढोका खोल्न सक्छ। आशावादलाई मिति र पहिलो कदमसँग बाँध्नुहोस्।",
      "सत्य बोल्नु तपाईंको स्वभाव हो; आज शिष्टता थप्नुहोस्। लामो सन्देशको छोटो रूप चाहिन सक्छ। बाहिरी हावा र दृश्य परिवर्तनले विश्वास फर्काउँछ।",
      "कानुनी, शैक्षिक वा प्रकाशनको कुरा स्पष्ट रूपरेखाले सुधार्छ। खर्च ननिकालेको यात्रा नकबुल गर्नुहोस्। सामर्थ्यभित्र रहेको उदारता धन्य हुन्छ।",
      "धनु, विश्वास आशाबाट मात्र होइन अभ्यासबाट बढ्छ। बिहानको प्रार्थना वा एक पृष्ठ पढाइ राख्नुहोस्। अर्को ठाउँका मित्रले उपयोगी समाचार ल्याउन सक्छन्।",
      "घर नसम्हाली छोडिँदैन भने साहसिक यात्रा स्वागतयोग्य छ। घर राख्नेहरूसँग योजना बाँड्नुहोस्। काममा ठूलो उद्देश्य ताक्नुहोस् र नजिकको काम सक्नुहोस्।",
      "आज शिक्षक, मार्गदर्शक र सार्वजनिक रूपमा सिक्न तयार जोसुकैलाई साथ छ। अलि ठूलो लाग्ने प्रश्न सोध्नुहोस्। साँझ कथा, शास्त्र वा लामो हिँडाइका लागि राम्रो छ।",
    ],
  },
  makar: {
    en: [
      "Makar, Saturn respects structure. Set the day’s order in the morning and keep the hardest duty before comfort. Reputation grows through finished work, not through announcement.",
      "Career and responsibility ask for a measured pace. Decline an extra burden that has no support. Bones, knees, and teeth repay warmth and regular meals.",
      "A long-term plan — savings, property, or a qualification — deserves one concrete action. Speak with an elder or a manager if a rule is unclear. Patience is not passivity.",
      "Makar, authority sits well on you when it is fair. Give credit to those who carried the quiet work. Evening is for family duty and an early close of the ledger.",
      "Ambition is healthy when the body is included in the plan. Schedule rest as you schedule meetings. A delayed payment or document can move if you follow up once, firmly.",
      "Build what will still matter next season. Repair a tool, renew a record, or honour a commitment made last year. Solitude for one hour will clarify the next decision.",
    ],
    ne: [
      "मकर, शनिले संरचनाको सम्मान गर्छ। बिहानै दिनको क्रम मिलाउनुहोस् र सुविधाअघि कठिन कर्तव्य राख्नुहोस्। प्रतिष्ठा घोषणाबाट होइन पूरा कामबाट बढ्छ।",
      "पेशा र जिम्मेवारीले नापिएको गति माग्छ। साथ नभएको थप बोझ अस्वीकार गर्नुहोस्। हड्डी, घुँडा र दाँतले न्यानोपन र नियमित भोजनको फल दिन्छ।",
      "बचत, सम्पत्ति वा योग्यताजस्तो दीर्घ योजनालाई एउटा ठोस काम चाहिन्छ। नियम अस्पष्ट भए ठूलाबडा वा प्रबन्धकसँग कुरा गर्नुहोस्। धैर्य निष्क्रियता होइन।",
      "मकर, न्यायपूर्ण हुँदा अधिकार तपाईंमा सुहाउँछ। शान्त काम बोक्नेहरूलाई श्रेय दिनुहोस्। साँझ परिवारको कर्तव्य र हिसाब चाँडो बन्द गर्नका लागि हो।",
      "योजनामा शरीर सामेल हुँदा महत्वाकांक्षा स्वस्थ हुन्छ। बैठकजस्तै विश्राम पनि तालिकामा राख्नुहोस्। एक पटक दृढतापूर्वक सोध्दा ढिलो भुक्तानी वा कागज अघि बढ्न सक्छ।",
      "अर्को मौसममा पनि महत्त्व रहने कुरा बनाउनुहोस्। औजार मर्मत गर्नुहोस्, अभिलेख नवीकरण गर्नुहोस्, वा गत वर्षको वचन पूरा गर्नुहोस्। एक घण्टा एकान्तले अर्को निर्णय स्पष्ट पार्छ।",
    ],
  },
  kumbh: {
    en: [
      "Kumbh, Saturn and a wider sky favour community, systems, and original thought. Share an idea with the people who can test it. Solitude is useful; isolation is not required.",
      "A group, network, or cause may ask for your time. Give a defined hour, not an open-ended promise. Technology helps if it serves the person, not the other way around.",
      "Friendship and principle meet today. Stand by a fair rule even if it is inconvenient. Income from skill or collaboration can improve if the terms are written down.",
      "Kumbh, innovation works best when the basics are stable. Pay the bill, answer the message, then invent. Circulation and the calves benefit from walking.",
      "You see patterns others miss. Explain them simply. A sudden invitation can be accepted if it does not break a prior word. Evening suits study of something humane and new.",
      "Detach from the need to be unusual for its own sake. The useful idea is the one that helps someone tomorrow. Keep water nearby and the phone face down during meals.",
    ],
    ne: [
      "कुम्भ, शनि र फराकिलो आकाशले समुदाय, प्रणाली र मौलिक सोचलाई साथ दिन्छ। जाँच्न सक्ने मानिससँग विचार बाँड्नुहोस्। एकान्त उपयोगी छ; एक्लोपन आवश्यक छैन।",
      "समूह, सञ्जाल वा अभियानले तपाईंको समय माग्न सक्छ। खुला वचन होइन तोकिएको घण्टा दिनुहोस्। प्रविधिले मानिसको सेवा गर्छ भने मात्र मद्दत गर्छ, उल्टो होइन।",
      "आज मित्रता र सिद्धान्त भेटिन्छन्। असुविधा भए पनि न्यायपूर्ण नियममा उभिनुहोस्। सर्त लेखिए सीप वा सहकार्यको आम्दानी सुध्रिन सक्छ।",
      "कुम्भ, आधार स्थिर हुँदा नवीनता राम्रो चल्छ। बिल तिर्नुहोस्, सन्देशको जवाफ दिनुहोस्, अनि नयाँ सोच निकाल्नुहोस्। हिँडाइले रक्तसञ्चार र पिँडुलामा फाइदा गर्छ।",
      "अरूले नदेखेको ढाँचा तपाईं देख्नुहुन्छ। त्यो सरल भाषामा बुझाउनुहोस्। अघिको वचन नतोड्ने भए अचानक निमन्त्रणा स्वीकार गर्न सकिन्छ। साँझ मानवीय र नयाँ कुरा पढ्न सुहाउँछ।",
      "अनौठो देखिनुपर्छ भन्ने आवश्यकताबाट अलग हुनुहोस्। उपयोगी विचार त्यो हो जसले भोलि कसैलाई मद्दत गर्छ। भोजनका बेला पानी नजिक र फोन उल्टो राख्नुहोस्।",
    ],
  },
  meen: {
    en: [
      "Meen, Jupiter and the waters favour compassion, prayer, art, and rest. Protect the morning from noise. A dream or a quiet feeling may point to a kindness you can offer today.",
      "Imagination is strong; ground it with one practical act. Finish a creative page, visit someone unwell, or settle a small spiritual duty. Boundaries keep empathy from becoming exhaustion.",
      "Meen, music, water, and gentle company restore you. Avoid substances or habits that blur judgment. A financial or travel detail needs a sober second look.",
      "Intuition is a guide, not a verdict. Check the fact before you act on a feeling about money or health. Forgiveness offered privately can lighten the heart.",
      "Service done without display suits this day. Help in a hospital, temple, school, or home if you are able. Sleep is medicine; take it before the mind starts bargaining.",
      "The unseen work — blessing, listening, making something beautiful — counts. Share credit with those who held the space. Close the day with gratitude and a glass of water.",
    ],
    ne: [
      "मीन, बृहस्पति र जलले करुणा, प्रार्थना, कला र विश्रामलाई साथ दिन्छ। बिहानलाई होहल्लाबाट जोगाउनुहोस्। सपना वा शान्त भावले आज दिन सकिने दया देखाउन सक्छ।",
      "कल्पना बलियो छ; एउटा व्यावहारिक कामले त्यसलाई जमिनमा राख्नुहोस्। सिर्जनाको एक पृष्ठ सक्नुहोस्, बिरामीलाई भेट्नुहोस्, वा सानो आध्यात्मिक कर्तव्य पूरा गर्नुहोस्। सीमाले समानुभूतिलाई थकान बन्न दिँदैन।",
      "मीन, संगीत, पानी र नरम साथले तपाईंलाई फर्काउँछ। निर्णय धमिल्याउने बानीबाट बच्नुहोस्। धन वा यात्राको एउटा कुरालाई शान्त भएर फेरि हेर्नुहोस्।",
      "अन्तरबोध मार्गदर्शक हो, फैसला होइन। धन वा स्वास्थ्यबारे भावनामा चल्नुअघि तथ्य जाँच्नुहोस्। निजी रूपमा दिइएको क्षमाले मन हलुका बनाउँछ।",
      "आज देखावाबिनाको सेवा सुहाउँछ। सकिन्छ भने अस्पताल, मन्दिर, विद्यालय वा घरमा मद्दत गर्नुहोस्। निद्रा औषधि हो; मनले मोलमोलाइ सुरु गर्नुअघि लिनुहोस्।",
      "नदेखिने काम — आशीर्वाद, सुनाइ, सुन्दर कुरा बनाउनु — गनिन्छ। ठाउँ थाम्नेहरूसँग श्रेय बाँड्नुहोस्। कृतज्ञता र एक गिलास पानीसँग दिन टुङ्ग्याउनुहोस्।",
    ],
  },
};
