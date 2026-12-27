# मुहूर्त-भास्कर: Bibaha and Bratabandha Lagan rules (implementation spec)

## 0. Source, method and how to read this file

- Book: अथ मुहूर्त-भास्कर, with the शारदा (Sharada) Nepali tika, by Pandit Karunanidhi Sharma Paudel.
- Scans: /workspace/books/muhurta-bhaskar-pages/ (66 photos, title page to p. 120). Rules were read by eye from the photos, not by OCR.
- Page numbers are the book's printed pages; "v" is the printed verse number. Verse numbering in the book has a few misprints.
- Chapters: Sangya p. 1-22, Shubhashubha p. 23 on, Sanskar (Bratabandha p. 65-68), Vivaha p. 69-90, Vadhu-pravesh p. 91-92.

Labels used on every rule:

- **[BOOK]** stated in the verse or tika.
- **[INFERRED]** follows from the book's wording but is not stated for this ceremony.
- **[SILENT]** the pages do not give it. Any value is an app setting and must not be shown to users as a rule of this book.
- HARD = reject the window. PREFER = affects ranking. WARN = show a note. PERSONAL = needs birth data.

### 0.1 What the book does NOT say (important)

The Vivaha chapter (p. 69-90) has **no** list of allowed or forbidden tithi, paksha, vara, yoga or karana, and no list of allowed lagna signs. It does **not** teach Latta, Pata, Yuti, Vedha, Bana, Ekargala, Krantisamya or Godhuli for Vivaha (Godhuli appears only for travel, p. 108). It gives no day-only or night-only rule.

For Vivaha and Bratabandha the pages give no rule for: Adhimasa, Kshayamasa, Simhastha Guru, Grahan, or a duration for Guru/Shukra bala and vriddha. The word Kharamasa is not used, but its effect on months is covered in 2.1 and 3.1. Adhik/Kshaya months are mentioned on p. 92 v8 only for where a bride lives in her first year.

## 1. General Muhurta and universal exclusions

### 1.1 Month and day definitions

| Rule | Page | Label |
|---|---|---|
| Solar month = Sun's stay in one rashi | p. 3 tika | BOOK |
| विवाहादिमा सौर मेह्ना लिईन्छ: use the SOLAR month for Vivaha etc. | p. 3 | BOOK |
| Solar month also for Bratabandha (the "आदि"). The same verse gives lunar month to "व्रत श्राद्ध", read here as fasts and shraddha | p. 3 | INFERRED |
| Lunar month: both amanta and purnimanta are accepted | p. 3 tika | BOOK |
| Vara runs sunrise to sunrise | p. 5 v17 | BOOK |
| Do not start shubha karya at a ritu junction. Ritus: Chait-Baisakh, Jeth-Asar, Saun-Bhadau, Asoj-Kartik, Mangsir-Push, Magh-Fagun | p. 3 v8-9 | BOOK; no duration given, so WARN near the solar entry into Jestha, Shrawan, Ashwin, Marga, Magh, Chaitra |

### 1.2 Tithi classes (p. 4)

- Nanda 1, 6, 11; Bhadra 2, 7, 12; Jaya 3, 8, 13; Rikta 4, 9, 14; Purna 5, 10, 15, 30 (v10-12).
- Quality (v13-14). Krishna: 1-5 shubha, 6-10 madhyama, 11-30 ashubha. Shukla: 1-5 ashubha, 6-10 madhyama, 11-15 shubha. PREFER.
- Panchaparva (v15): Krishna 14, Aunsi, Ashtami, Ravi-sankranti, Purnima. This is a definition; the book applies it as an exclusion to Chuda (p. 62), not to Vivaha.

### 1.3 Vara and grahas

- Shubha vara: Mon, Wed, Thu, Fri. Papa vara: Sun, Tue, Sat (p. 5 v18). PREFER, except where a ceremony has its own rule.
- Shubha graha: Moon, Mercury, Venus, Jupiter. Papa graha: Ketu, Sun, Rahu, Saturn, Mars (p. 18).
- Rashi lords and exaltation: p. 18-19. Navamsa: 3°20' each; Mesha/Simha/Dhanu count from Mesha, Vrisha/Kanya/Makara from Makara, Mithuna/Tula/Kumbha from Tula, Karka/Vrischika/Meena from Karka (p. 20-21).
- Hora: odd rashi, first half Sun and second half Moon; even rashi the reverse. Moon hora is shubha, Sun hora ashubha (p. 16 v65-67).

### 1.4 Tithi + vara yogas

| Yoga | Sun | Mon | Tue | Wed | Thu | Fri | Sat | Page |
|---|---|---|---|---|---|---|---|---|
| Krakacha (tithi + vara = 13) | 12 | 11 | 10 | 9 | 8 | 7 | 6 | p. 9 v33 |
| Samvartaka | 7 | - | - | 1 | - | - | - | p. 9 v34 |
| Mrityu | Nanda | Bhadra | Nanda | Jaya | Rikta | Bhadra | Purna | p. 9 v35-36 |
| Agni / Hutashana | 12 | 6 | 7 | 8 | 9 | 10 | 11 | p. 9 v37 |
| Kulika | 7 | 6 | 5 | 4 | 3 | 2 | 1 | p. 10 v38 |
| Dagdha | 12 | 11 | 5 | 3 | 6 | 8 | 9 | p. 10 v39 |
| Visha | 4 | 6 | 7 | 2 | 8 | 9 | 7 | p. 10 v40 |
| Siddhi (good) | - | - | Jaya | Jaya (sic) | Purna | Nanda | Rikta | p. 10 v41 |

The printed Siddhi entry Wed = Jaya contradicts Mrityu Wed = Jaya. Treat Wed + Jaya as Mrityu and do not award Siddhi.

### 1.5 Nakshatra + vara yogas

- Yamaghanta (p. 10 v42): Sun Magha, Mon Vishakha, Tue Ardra, Wed Mula, Thu Krittika, Fri Rohini, Sat Hasta.
- Yamadanshtra (p. 11 v44-45): Sun Magha/Vishakha; Mon Vishakha/Mula; Tue Krittika/Bharani; Wed Purvashadha/Punarvasu; Thu Uttarashadha/Abhijit; Fri Anuradha/Rohini; Sat Shravana/Shatabhisha.
- **To be avoided in every work, सर्वकार्य त्याज्य** (p. 11 v46-47), vara + nakshatra + tithi together: Sun Hasta 5; Mon Mrigashira 6; Tue Ashwini 7; Wed Anuradha 8; Thu Pushya 9; Fri Revati 10; Sat Rohini 11. HARD.
- Amritasiddhi (p. 11 v43) and Sarvarthasiddhi (p. 12 v48-49) are good yogas. Several printed entries look misprinted, so do not use them to approve or rank a window until a pandit confirms the table.

### 1.6 Anandadi 28 yogas (p. 12-13 v51-54)

Count from the day's start nakshatra to the current nakshatra: Sun Ashwini, Mon Mrigashira, Tue Ashlesha, Wed Hasta, Thu Anuradha, Fri Uttarashadha, Sat Shatabhisha. When the nakshatra changes, the yoga changes.

If the work is unavoidable, skip these opening ghatis: Dhwanksha, Mudgara, Vajra 5; Padma, Lumba 4; Kana, Musala 2; Gada 7; Dhumra 1; Raksha, Mrityu, Utpata, Kala: all. WARN.

### 1.7 Vishkambhadi yogas (p. 23-24 v1-3)

Skip these opening ghatis, then do the work: Vyatipata and Vaidhriti **all**; Parigha 30; Vishkambha 3; Vajra 3; Vyaghata 9; Shula 5; Ganda 6; Atiganda 6. The heading is "आवश्यक परे", so this is the minimum exclusion. General rule; the ceremony chapters do not repeat it. HARD for these ghatis.

### 1.8 Bhadra / Vishti (p. 24-26)

- Occurs in: Shukla 4 and 11 second half; Shukla 8 and 15 first half; Krishna 3 and 10 second half; Krishna 7 and 14 first half (v7-8).
- **भद्राका मुखमा केही शुभकाम न गर्नु है**: no shubha work in the mukha (v5). HARD.
- In need, the puchchha has no dosha (v5-6).
- First-half Bhadra is shubha at night; second-half Bhadra is shubha by day (v6).
- Vasa by Moon rashi: Kumbha, Meena, Karka, Simha = earth; Mesha, Vrisha, Mithuna, Vrischika = heaven; Makara, Kanya, Tula, Dhanu = patala. It gives its result only where it resides (v9-10).

Ghatis within a 60-ghati tithi; scale by actual tithi length (p. 25):

| Tithi | Mukha | Puchchha |
|---|---|---|
| Shukla 4 | 30-35 | 57-60 |
| Shukla 8 | 7.5-12.5 | 4.5-7.5 |
| Shukla 11 | 45-50 | 42-45 |
| Shukla 15 | 22.5-27.5 | 19.5-22.5 |
| Krishna 3 | 52.5-57.5 | 49.5-52.5 |
| Krishna 7 | 15-20 | 12-15 |
| Krishna 10 | 37.5-42.5 | 34.5-37.5 |
| Krishna 14 | 0-5 | 27-30 |

Some printed ghati figures are misprinted. The table uses the book's prahar rule (7.5 ghati each; mukha = first 5 of its prahar, puchchha = last 3). For Krishna 7 the text says 2nd prahar but prints 15-20, which is the 3rd; 15-20 is used.

App default: mukha HARD. The rest of Bhadra outside the puchchha is HARD only when Moon is in an earth-vasa rashi and the day/night relief does not apply. That combination is INFERRED.

### 1.9 Panchaka (p. 8 v28-29)

Second half of Dhanishtha through Revati. Forbidden only for southward travel, cremation, collecting grass or wood, pillars and roofing. **Not** an exclusion for Vivaha or Bratabandha.

### 1.10 Cancellation rules (p. 14)

- Raviyoga (v55): Moon's nakshatra is 4th, 6th, 9th, 10th, 13th or 20th from Sun's. Bad yogas lose their effect.
- Regional rule (v56): bad tithi/vara/nakshatra yogas act fully in Khasha, Huna and Banga country, less elsewhere. The book does not map these to modern borders. WARN only.
- **Shuddha lagna destroys all dosha (v57)**: match everything if you can; otherwise place the stated grahas correctly in the lagna.

So 1.4, 1.5 (except सर्वकार्य त्याज्य) and 1.6 are WARN, not HARD, once the lagna is shuddha. This is why results are graded (section 4.5).

### 1.11 Moon, Tara and personal ghata

- Moon from janma rashi (p. 27 v14-15): 4 quarrel, 8 danger to life, 12 total loss; the others are good. PERSONAL.
- Tara (p. 28 v22-23): 1 janma, 2 sampat, 3 vipat, 4 kshema, 5 pratyari, 6 sadhana, 7 badha, 8 mitra, 9 paramamaitri. The text names house-building and travel, not these ceremonies. WARN.
- Remedial gifts when a limb is weak (p. 28 v24-25): tithi rice, vara gems, yoga gold, nakshatra cow, tara salt, nadi gold, karana paddy, Moon conch.
- Ghata by janma rashi (p. 21-22 v86-92) lists the harmful Moon, nakshatra, vara, tithi, yoga, karana and lagna per rashi. PERSONAL WARN (general rule, not repeated for these ceremonies).

| Janma rashi | Moon | Nakshatra | Vara | Tithi | Yoga | Karana | Lagna (verse) |
|---|---|---|---|---|---|---|---|
| Mesha | Mesha | Magha | Sun | Nanda | Vishkambha | Bava | Mesha |
| Vrisha | Kanya | Hasta | Sat | Purna | Shubha | Shakuni | Mithuna |
| Mithuna | Kumbha | Swati | Mon | Bhadra | Parigha | Chatushpada | Kanya |
| Karka | Simha | Anuradha | Wed | Bhadra | Vyaghata | Naga | Makara |
| Simha | Makara | Mula | Sat | Jaya | Dhriti | Bava | Vrisha |
| Kanya | Mithuna | Shravana | Sat | Purna | Shula | Kaulava | Simha |
| Tula | Dhanu | Shatabhisha | Thu | Rikta | Shula | Taitila | Meena |
| Vrischika | Vrisha | Revati | Fri | Nanda | Vyatipata | Gara | Mithuna |
| Dhanu | Meena | Bharani | Fri | Jaya | Vajra | Taitila | Simha |
| Makara | Simha | Rohini | Tue | Rikta | Vaidhriti | Shakuni | Mithuna |
| Kumbha | Dhanu | Ardra | Thu | Jaya | Ganda | Kimstughna | Mesha |
| Meena | Kumbha | Ashwini | Fri | Purna | not in verse; table unclear | Chatushpada (verse "चतुर्ग") | Karka |

The printed summary table on p. 22 gives different ghata lagnas from the verse for most rashis (it appears to read 1, 2, 4, 7, 10, 12, 6, 8, 9, 11, 3, 5). Do not use ghata lagna until a pandit confirms it.

### 1.12 Guru and Shukra asta, bala, vriddha (p. 63 v54)

Verse: **बूढा बालक अस्त शुक्र गुरुमा हुँदैन चूडादि ता**. No Chuda etc. while Shukra or Guru is old, young or set.

- Bratabandha: HARD. It comes under "चूडादि", and the tika names Bratabandha beside Chuda for the menstruation rule. INFERRED, strong.
- Vivaha: the Vivaha chapter never states it. INFERRED, weak. Suggested default is ON and labelled "extended from p. 63".
- The number of days or degrees for asta, bala and vriddha is SILENT; make them settings.

## 2. Bratabandha / Upanayana (p. 65-68, with p. 62-63)

### 2.1 Months (p. 66 v65; p. 63 v53)

Verse: दक्षिणायन आषाढ ... त्यागी. Tika: leave 7 months, 5 nakshatras, 2 varas, 9 tithis. HARD.

- Forbidden: Dakshinayana (Sun in Karka to Dhanu: Shrawan, Bhadra, Ashwin, Kartik, Marga, Poush) plus Ashadh. That is exactly 7 solar months, which confirms the solar reading.
- **Allowed: Magh, Falgun, Chaitra, Baisakh, Jestha.**
- App setting: Ashadh stays forbidden by this verse and by Jyotih Sara (Magh through Jyeshtha). The owner community setting `bratabandhaAllowAshadh` still opens Ashadh; every other Bratabandha rule stays on. Neither book gives a Shukla-before-Harishayani exception.
- Chaitra: "व्रतबन्ध चूडा गरनू हुन्छ चैत्रमा"; Chuda may be done with Bratabandha even in Chaitra (p. 63).
- An eldest son should not have Chuda etc. in Jestha (p. 63 v54). PERSONAL; INFERRED for Bratabandha from "चूडादि".

### 2.2 Tithi and paksha (p. 66 v65; p. 67 v68, v71-72)

- v65 excludes: Rikta (4, 9, 14), Ashtami, Aunsi, Trayodashi, Shashthi, Purnima.
- Galagraha (v72) excludes: 13, 14, 15/30, 1; 7, 8, 9; and 4.
- Krishna paksha from Shashthi onward destroys the Bratabandha (v68 and tika).

**Result, HARD:**

- Shukla allowed: 2, 3, 5, 10, 11, 12.
- Krishna allowed: 2, 3, 5.

Notes: the tika says 9 tithis but the verse names 8; the ninth is not identified. The words "कृष्ण पक्षमा" in v65 could also be read as excluding all of Krishna paksha. v68 starts the ban at Shashthi, so Krishna 2, 3, 5 are kept but ranked below Shukla.

### 2.3 Vara and nakshatra (p. 66 v66)

- Forbidden vara: Sat, Tue. Allowed: Sun, Mon, Wed, Thu, Fri. HARD.
- Forbidden nakshatra: Bharani, Krittika, Magha, Vishakha, Jyeshtha. "बाँकी हुन्": the other 22 are allowed. HARD.

### 2.4 Yoga and karana

No Bratabandha-specific list. Use 1.7 and 1.8.

### 2.5 Time of day (p. 67 v71)

Avoid: aparahna, anadhyaya, pradosha, galagraha, night, and the day after thunder. HARD.

- Search from sunrise to the start of aparahna only.
- The book does not define aparahna. Setting: the 4th fifth of the day, so the search ends at sunrise + 3/5 of day length.
- Anadhyaya and pradosha dates are not defined on the pages: SILENT, make them settings.
- Thunder the previous day cannot be computed: WARN text.

### 2.6 Lagna

Destroying placements (p. 66-67 v68 and tika). HARD:

- Lagna lord, Moon or Jupiter in 6 or 8.
- Moon or Venus in 12.
- Any papa graha in 1, 5 or 8.

The verse prints "पञ्चम षष्ठ लग्न" but the tika says 1, 5, 8. The tika is followed, because v67 wants papa grahas in 6.

Ideal placements (p. 66 v67 and tika). PREFER:

- Papa grahas in 3, 6, 11.
- Shubha grahas anywhere except 6, 8, 12.
- Full Moon in Vrisha or Karka, in the lagna.
- Shubha hora and shubha navamsa rising.

Why the first is not HARD: Rahu and Ketu are always 7 houses apart, so both can never be in 3/6/11 together. As a hard rule it would reject every lagna in every year. No lagna sign is named as forbidden.

### 2.7 Personal rules

- Guru, Sun and Moon must not be 4th, 8th or 12th from the boy's janma rashi (p. 66 v64). HARD when birth data is known.
- Age (p. 65 v63): Brahmin 8 (5 if able), Kshatriya 11 or 6, Vaishya 12 or 8. Up to double is the secondary limit (Brahmin 16). Count from conception or birth.
- Lords (p. 67 v69-70): Brahmin Jupiter/Venus, Kshatriya Mars/Sun, Vaishya Moon, Shudra Saturn. Veda: Rig Jupiter, Yajur Venus, Sama Mars, Atharva Mercury. The Veda lord, Moon, Sun and Jupiter should be strong; that lord's vara and lagna are good. PREFER. For Samaveda, Tuesday stays excluded by v66.
- Not if the mother is menstruating (p. 63). If Nandi shraddha is done and no other lagna exists, do it with shanti (p. 68 v74).
- The Chuda limits for a mother past 5 months of pregnancy and a child under 5 are stated for Chuda (p. 63 v54). WARN when Chuda is done together.
- Samavartana uses the Bratabandha muhurta; Keshanta at 16 uses the Chuda muhurta (p. 68 v73).

## 3. Bibaha / Vivaha (p. 69-90)

### 3.1 Months (p. 79 v40)

Verse: **वैशाख ज्येष्ठ आषाढ मार्ग माघ र फागुमा । विवाह गरनू, छोडी चतुर्मास् पौष चैतमा ॥** HARD, solar months (p. 3).

- **Allowed: Baisakh, Jestha, Ashadh, Marga, Magh, Falgun.**
- **Forbidden: Shrawan, Bhadra, Ashwin, Kartik (Chaturmasa), Poush, Chaitra.**
- Chaturmasa is taken as the four solar months, since 6 + 4 + 2 = 12. A lunar Harishayani to Haribodhini cut-off inside Ashadh or Marga is not in the book; offer it as a setting, default WARN.

Three-Jyeshtha rule (p. 79 v41), PERSONAL: Jestha month + eldest son + eldest daughter: do not marry. Two of the three: middling. Some rishis avoid only the first 10 days of Jestha, and this is used in great need.

### 3.2 Nakshatra (p. 87 v70)

HARD. **Rohini, Mrigashira, Magha, Uttaraphalguni, Hasta, Swati, Anuradha, Mula, Uttarashadha, Uttarabhadrapada, Revati** (11).

### 3.3 Tithi, paksha, vara, yoga, karana

SILENT in the Vivaha chapter. Do not hard-reject any tithi, paksha or vara in the book's name. Rank with 1.2 and 1.3, warn with 1.4 to 1.6, and apply 1.5 (सर्वकार्य त्याज्य), 1.7 and 1.8 as general rules.

### 3.4 Lagna: forbidden placements (p. 87-88 v72 and tika)

Even one of these is called harmful to the couple. HARD. Houses count from lagna.

| Graha | Forbidden houses |
|---|---|
| Moon | 1, 6, 7, 8, 12 |
| Venus | 3, 6, 7, 8 |
| Jupiter, Mercury | 7, 8 |
| Mars | 1, 7, 8 |
| Sun, Saturn | 1, 7 |
| Rahu | 1, 4, 7 |
| Ketu | 1, 7 |
| Lord of the lagna, of the rising drekkana, or of the rising navamsa | 8 |

The verse says every graha in 7 ("सप्तम सबै"); this also gives the 7th-house entries for Sun, Saturn and Ketu.

### 3.5 Lagna: good placements (p. 87 v71 and tika). PREFER

- Any graha in 11.
- Moon in 2, 3 or 4.
- Rahu, Saturn, Sun in 3, 6 or 8.
- Shubha grahas outside their forbidden houses.

No lagna sign is named as allowed or forbidden, and no day or night limit is given. Search all 24 hours and all 12 lagnas.

### 3.6 Named doshas (p. 88-89). HARD

- **Jamitra (v73):** any graha in the 7th from lagna or from Moon, or in the 55th navamsa from Moon. Counting inclusively, the 55th navamsa is the one exactly opposite Moon's, so it always lies inside the 7th sign. The sign test is therefore enough; report the navamsa hit as the more exact form.
- **Kartari (v74):** papa grahas in both 2nd and 12th. The verse counts from lagna or Moon; the tika mentions lagna only. Check both.
- **Mahakartari (v75):** as Kartari, with the 2nd-house graha retrograde and the 12th-house graha direct. A worse grade of the same dosha.

Because v57 (p. 14) says a shuddha lagna destroys doshas, it cannot be used to cancel these: they are what makes a lagna not shuddha.

### 3.7 Couple-specific rules. PERSONAL

- Guru, Sun and Moon not 4, 8, 12 from own rashi (p. 66 v64). Guru is checked for the bride, Sun for the groom, Moon for both (p. 75 v21).
- Guru from the bride's rashi (p. 75-76 v22): 2, 5, 7, 9, 11 good; 1, 3, 6, 10 with puja; 4, 8, 12 bad.
- Sun from the groom's rashi (p. 76 v23): 3, 6, 10, 11 good; 1, 2, 5, 7, 9 with puja; 4, 8, 12 bad.
- Mangal dosha: Mars in 1, 4, 7, 8, 12 of the birth chart, with cancellations (p. 78 v35-37).
- Guna milan p. 80-85. Same lord or friendly lords cancel bhakut, nadi and gana dosha (p. 90 v78).
- Birth in Mula first 3 padas, Ashlesha last 3, Jyeshtha last 3, Vishakha last pada: said to trouble specific in-laws (p. 79 v38). WARN.
- After a son's wedding, no daughter's wedding and no son's Bratabandha or other small mangal for 6 months (p. 89 v76). No three mangals within 6 months within 3 generations; allowed if the samvatsara changes (p. 89 v77).

## 4. Month-by-month derivation

### 4.1 The twelve months

BS month = sidereal rashi of the Sun.

| # | BS month | Sun in | Bibaha | Bratabandha |
|---|---|---|---|---|
| 1 | Baisakh | Mesha | **Allowed** (p. 79) | **Allowed** (p. 66) |
| 2 | Jestha | Vrisha | **Allowed**; three-Jyeshtha rule | **Allowed**; not for an eldest son (p. 63) |
| 3 | Ashadh | Mithuna | **Allowed** | Book forbids Ashadh (p. 66); app opens it as a community setting |
| 4 | Shrawan | Karka | Forbidden: Chaturmasa | Forbidden: Dakshinayana |
| 5 | Bhadra | Simha | Forbidden: Chaturmasa | Forbidden: Dakshinayana |
| 6 | Ashwin | Kanya | Forbidden: Chaturmasa | Forbidden: Dakshinayana |
| 7 | Kartik | Tula | Forbidden: Chaturmasa | Forbidden: Dakshinayana |
| 8 | Marga | Vrischika | **Allowed** | Forbidden: Dakshinayana |
| 9 | Poush | Dhanu | Forbidden: Poush named | Forbidden: Dakshinayana |
| 10 | Magh | Makara | **Allowed** | **Allowed** |
| 11 | Falgun | Kumbha | **Allowed** | **Allowed** |
| 12 | Chaitra | Meena | Forbidden: Chaitra named | **Allowed** (p. 63, 66) |

An allowed month can still have no result in a given year, for example when Guru or Shukra is asta.

### 4.2 Inputs

Latitude, longitude, IANA timezone, BS year and month; optional birth data. Settings: ayanamsa (suggest Lahiri), node type (suggest mean), whole-sign houses, asta/bala/vriddha limits, aparahna limit. The book does not specify any of these.

### 4.3 Algorithm

1. Find the exact instants the Sun enters and leaves the month's rashi. Use these, not midnight, as limits.
2. If 4.1 says forbidden, return no windows and the reason with its page.
3. For each local day compute sunrise and next sunrise; vara changes at sunrise.
4. Find the exact change times of tithi, nakshatra, yoga, karana, lagna sign, hora, drekkana, navamsa, and each graha's rashi. Split time at every change, plus Bhadra mukha/puchchha and yoga ghati limits.
5. All rules are constant inside a segment, so test each segment once.
6. Apply HARD rules in this order and keep the first failure plus all others: month, Guru/Shukra, tithi, vara, nakshatra, time of day, yoga ghatis, Bhadra, सर्वकार्य त्याज्य, lagna.
7. With birth data, apply PERSONAL rules.
8. Merge neighbouring passing segments with the same lagna sign and grade. Drop very short ones (setting, suggest under 10 minutes).
9. Return local start and end with UTC offset, lagna, limbs, grade, reasons and pages.

House of graha g = ((rashi(g) - rashi(lagna) + 12) mod 12) + 1. One ghati of a yoga or tithi = its actual length / 60.

### 4.4 Rule data

    BIBAHA.months        = [1,2,3,8,10,11]
    BIBAHA.nakshatras    = [4,5,10,12,13,15,17,19,21,26,27]   // Ashwini = 1, no Abhijit
    BIBAHA.badHouses     = { Moon:[1,6,7,8,12], Venus:[3,6,7,8], Jupiter:[7,8], Mercury:[7,8],
                             Mars:[1,7,8], Sun:[1,7], Saturn:[1,7], Rahu:[1,4,7], Ketu:[1,7] }
    BIBAHA.lordsNotIn8   = [lagnaLord, drekkanaLord, navamsaLord]
    BIBAHA.doshas        = [jamitraLagna, jamitraMoon, kartariLagna, kartariMoon]
    BIBAHA.tithi/vara    = no book rule

    BRATA.months         = [10,11,12,1,2]
    BRATA.shuklaTithis   = [2,3,5,10,11,12]
    BRATA.krishnaTithis  = [2,3,5]
    BRATA.varas          = [Sun,Mon,Wed,Thu,Fri]
    BRATA.badNakshatras  = [2,3,10,16,18]
    BRATA.time           = sunrise .. sunrise + 0.6 * dayLength   // 0.6 is a setting
    BRATA.badHouses      = { lagnaLord:[6,8], Moon:[6,8,12], Jupiter:[6,8], Venus:[12],
                             Sun,Mars,Saturn,Rahu,Ketu:[1,5,8] }

### 4.5 Grades (app design, based on p. 14 v57)

- **A:** every HARD rule passes and there is no WARN yoga, or Raviyoga cancels it.
- **B:** every HARD rule passes and a WARN yoga remains; the shuddha lagna covers it (v57).
- **None:** a HARD rule fails.

Rank inside a grade by PREFER matches.

### 4.6 Text when a month has no lagan

- Forbidden month: "Muhurta-Bhaskar p. 79 excludes Poush for Bibaha."
- Allowed month, no window: give the count of days removed by each rule and the largest blocker, e.g. "Shukra asta for the whole month."
- Any result that depends on a SILENT or INFERRED setting must say so.

### 4.7 Tests

- Forbidden months return zero windows for every year and place.
- No Bibaha window has any graha in the 7th from lagna or Moon.
- No Bratabandha window is on Tue or Sat, in Krishna 6 or later, or after the aparahna limit.
- A graha changing rashi, or a tithi ending, inside a lagna splits the window.
- Results for Kathmandu and New York differ in vara limits and lagna times.

## 5. Points for a pandit to confirm

1. Guru/Shukra asta for Vivaha, and the bala/vriddha day counts.
2. Adhimasa, Kshayamasa, Grahan and Simhastha Guru: the book is silent for both ceremonies.
3. Krishna 2, 3, 5 for Bratabandha, and the unnamed ninth tithi.
4. Vivaha tithi and vara, which the book does not list.
5. Whether Jamitra from Moon by whole sign is wanted as strictly as the tika states.
6. Definitions of aparahna, anadhyaya and pradosha.
7. The ghata lagna list (p. 21-22) and the Amritasiddhi and Sarvarthasiddhi entries (p. 11-12), which look misprinted or conflict.
