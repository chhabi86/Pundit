# ज्योतिःसारः — अष्टकूट मिलान (Melapak)

Source: *ज्योतिःसारः*, Babu Madhav Prasad Sharma, Varanasi. PDF `Jyotih-Sara-Babu-Madhav-Prasad-Sharma.pdf`, PDF pages 179–193, printed pages १५८–१७२.

Matching uses each person’s sidereal Moon: rashi, nakshatra, and charan/pada (1–4). Birth date, clock time, and the place’s time-zone offset on that date fix the Moon longitude. The first person is the groom (वर) and the second is the bride (कन्या), as the printed चक्रम् tables require.

Pada is `floor((moonLongitude % (360/27)) / (360/27/4)) + 1`.

## Eight kootas

| Koota | Max | Printed table |
|---|---|---|
| Varna वर्ण | 1 | p. १६९ |
| Vashya वश्य | 2 | p. १६९ |
| Tara / Dina तारा | 3 | p. १६९ |
| Yoni योनि | 4 | p. १७० |
| Graha Maitri ग्रहमैत्री | 5 | p. १७० |
| Gana गण | 6 | p. १७१ |
| Bhakoota भकूट | 7 | p. १७१ |
| Nadi नाडी | 8 | p. १७२ |

Total maximum is 36.

### Guna threshold, verses ३५४–३५९, p. १७२

- More than 18 gunas: marriage is auspicious.
- Exactly 18: madhyama (मध्यम).
- Less than 18: marriage is inauspicious.

An uncanceled major dosha still blocks the match even when the guna total is 18 or more.

## Varna, p. १५८ and p. १६९

| Varna | Rank | Rashis |
|---|---|---|
| Brahmin ब्राह्मण | 4 | Karka, Vrishchika, Meena (४।८।१२) |
| Kshatriya क्षत्रिय | 3 | Mesha, Simha, Dhanu (१।५।९) |
| Vaishya वैश्य | 2 | Vrishabha, Kanya, Makara (२।६।१०) |
| Shudra शूद्र | 1 | Mithuna, Tula, Kumbha (३।७।११) |

Score 1 when the groom’s varna is equal to or higher than the bride’s. Otherwise 0.

### Varna parihar, verse ३६०, p. १७२

If the raw rashi comparison fails, and the rashi varna is lower while the rashi lord’s varna is higher, take the lord’s varna. A passing raw comparison keeps its point.

| Rashis | Lord | Lord varna |
|---|---|---|
| १।८ | Mangal | Kshatriya |
| २।७ | Shukra | Brahmin |
| ३।६ | Budha | Shudra |
| ९।१२ | Guru | Brahmin |
| १०।११ | Shani | Shudra |
| ४ | Chandra | Vaishya |
| ५ | Surya | Kshatriya |

## Vashya, verses ३२२–३२५, p. १५८

Printed वश्यचक्रम्:

| Group | Rashis |
|---|---|
| Chatushpada चतुष्पद | first half of Makara, Mesha, Simha, second half of Dhanu, Vrishabha |
| Keeta कीट | Karka |
| Sarpa सर्प | Vrishchika |
| Dvipada द्विपद | Tula, Mithuna, Kanya, first half of Dhanu |
| Jalachara जलचर | second half of Makara, Kumbha, Meena |

Half a rashi is 15°. Simha is चतुष्पद in this book. Kumbha is जलचर.

The गुणचक्रम् on p. १६९ has five rows: चतु, मान, जल, वन, कीट. Scoring maps चतुष्पद→चतु, द्विपद→मान, जलचर→जल, सर्प→वन, कीट→कीट, so Vrishchika uses the वन row and Karka uses the कीट row.

Rows are the bride, columns the groom. `॥` is ½.

| Bride \ Groom | च | मा | ज | व | की |
|---|---|---|---|---|---|
| चतु | 2 | 1 | 1 | ½ | 1 |
| मान | 1 | 2 | 1 | 0 | 0 |
| जल | 1 | ½ | 2 | 1 | 1 |
| वन | 0 | 0 | 1 | 2 | 0 |
| कीट | 1 | 0 | 1 | 0 | 2 |

## Tara, verse ३२६, p. १५९ and p. १६९

Count from the bride’s nakshatra to the groom’s, and from the groom’s to the bride’s. Divide each count by 9. Remainder 3, 5, or 7 is an inauspicious tara.

- Both taras auspicious: 3
- One auspicious and one inauspicious: 1½
- Both inauspicious: 0

## Yoni, verses ३२७–३३२, pp. १५९–१६० and p. १७०

| Yoni | Nakshatras |
|---|---|
| Horse अश्व | Ashwini, Shatabhisha |
| Elephant गज | Bharani, Revati |
| Sheep मेष | Krittika, Pushya |
| Serpent सर्प | Rohini, Mrigashira |
| Dog श्वान | Ardra, Mula |
| Cat मार्जार | Punarvasu, Ashlesha |
| Rat मूषक | Purva Phalguni, Magha |
| Cow गौ | Uttara Phalguni, Uttara Bhadrapada |
| Buffalo महिष | Hasta, Swati |
| Tiger व्याघ्र | Chitra, Vishakha |
| Deer मृग | Anuradha, Jyeshtha |
| Monkey वानर | Purva Ashadha, Shravana |
| Mongoose नकुल | Uttara Ashadha |
| Lion सिंह | Dhanishta, Purva Bhadrapada |

Mahavaira pairs, score 0: Cow–Tiger, Buffalo–Horse, Dog–Deer, Lion–Elephant, Monkey–Sheep, Mongoose–Serpent.

The योनिचक्रम् on p. १७० is symmetric. Same yoni scores 4. The printed grid is:

```
अश्व   4 2 2 3 2 2 2 1 0 1 3 3 2 1
गज    2 4 3 3 2 2 2 2 3 1 2 3 2 0
मेष   2 3 4 2 1 2 1 3 3 1 2 0 3 1
सर्प   3 3 2 4 2 1 1 1 1 2 2 2 0 2
श्वान  2 2 1 2 4 2 1 2 2 1 0 2 1 1
मार्जार 2 2 2 1 2 4 0 2 2 1 3 3 2 1
मूष   2 2 1 1 1 0 4 2 2 2 2 2 1 2
गौ    1 2 3 1 2 2 2 4 3 0 3 2 2 1
महिष  0 3 3 1 2 2 2 3 4 1 2 2 2 1
व्याघ्र 1 1 1 2 1 1 2 0 1 4 1 1 2 1
मृग   3 2 2 2 0 3 2 3 2 1 4 2 2 1
वानर  3 3 0 2 2 3 2 2 2 1 2 4 3 2
नकुल  2 2 3 0 1 2 1 2 2 2 2 3 4 2
सिंह  1 0 1 2 1 1 2 1 1 1 1 2 2 4
```

Column and row order is Horse through Lion as listed above.

## Graha Maitri, verses ३३३–३३४, pp. १६०–१६१ and p. १७०

Natural friendship:

| Graha | Friends | Neutral | Enemies |
|---|---|---|---|
| Surya | Chandra, Mangal, Guru | Budha | Shukra, Shani |
| Chandra | Surya, Budha | Mangal, Guru, Shukra, Shani | none |
| Mangal | Surya, Chandra, Guru | Shukra, Shani | Budha |
| Budha | Surya, Shukra | Mangal, Guru, Shani | Chandra |
| Guru | Surya, Chandra, Mangal | Shani | Budha, Shukra |
| Shukra | Budha, Shani | Mangal, Guru | Surya, Chandra |
| Shani | Budha, Shukra | Guru | Surya, Chandra, Mangal |

Printed मैत्री चक्रम्, groom lord by bride lord. The chart is symmetric. Same lord scores 5.

```
सू 5 5 5 4 5 0 0
चं 5 5 4 1 4 1 1
मं 5 4 5 1 5 3 1
बु 4 1 1 5 1 5 4
गु 5 4 5 1 5 0 3
शु 0 1 3 5 0 5 5
श  0 1 1 4 3 5 5
```

Order: Surya, Chandra, Mangal, Budha, Guru, Shukra, Shani.

## Gana, verses ३३५–३३६, pp. १६१–१६२ and p. १७१

| Gana | Nakshatras |
|---|---|
| Rakshasa | Magha, Ashlesha, Dhanishta, Jyeshtha, Mula, Shatabhisha, Krittika, Chitra, Vishakha |
| Manushya | the three Purvas, the three Uttaras, Rohini, Bharani, Ardra |
| Deva | Punarvasu, Mrigashira, Shravana, Revati, Swati, Hasta, Ashwini, Pushya, Anuradha |

Rows are the bride, columns the groom:

| Bride \ Groom | Deva | Manushya | Rakshasa |
|---|---|---|---|
| Deva | 6 | 5 | 1 |
| Manushya | 6 | 6 | 0 |
| Rakshasa | 1 | 0 | 6 |

Manushya with Rakshasa scores 0. The tika calls that combination fatal.

## Bhakoota, verse ३३७, p. १६२ and p. १७१

Count from the bride’s rashi to the groom’s, and from the groom’s to the bride’s.

- 6th or 8th: षडाष्टक, death
- 9th or 5th: नवपञ्चक, loss of children
- 2nd or 12th: द्विर्द्वादश, poverty
- otherwise: happiness

The राशि कूट चक्रम् awards 7 or 0. Distance is counted from the groom’s rashi to the bride’s rashi, 1 through 12. Distances 2, 5, 6, 8, 9, and 12 score 0. Distances 1, 3, 4, 7, 10, and 11 score 7.

The tika on p. १७१ adds:

- Dushta bhakoota, bride’s rashi far from the groom’s, and yoni friendship: 4. Otherwise dushta bhakoota: 0.
- Same nakshatra and different pada: 1, including when that nakshatra spans two rashis
- Same rashi and different nakshatra: 5

“Far” is implemented as a groom-to-bride count of 7 or more.

### मृत्युषडाष्टक, verse ३३८, p. १६३

Mesha–Kanya, Vrishabha–Dhanu, Mithuna–Vrishchika, Kumbha–Karka, Makara–Simha, Tula–Meena.

### प्रीति / वृद्धि षडाष्टक, verse ३३९, p. १६३

Mesha–Vrishchika, Makara–Mithuna, Kanya–Kumbha, Tula–Vrishabha, Simha–Meena, Dhanu–Karka.

These six pairs are still षडाष्टक on the guna chart. They are the friendly form, and the parihar rules below can clear them.

### द्विर्द्वादश note, p. १६६

The footnote lists Meena–Mesha, Vrishabha–Mithuna, Karka–Simha, Kanya–Tula, Vrishchika–Dhanu, Makara–Kumbha as examples. Every 2/12 pair is द्विर्द्वादश.

## Nadi, verse ३४१, p. १६४ and p. १७२

| Nadi | Nakshatras |
|---|---|
| Adi आदि | Jyeshtha, Mula, Ardra, Punarvasu, Shatabhisha, Purva Bhadrapada, Uttara Phalguni, Hasta, Ashwini |
| Madhya मध्य | Pushya, Mrigashira, Chitra, Anuradha, Bharani, Dhanishta, Purva Ashadha, Purva Phalguni, Uttara Bhadrapada |
| Antya अन्त्य | Swati, Vishakha, Krittika, Rohini, Ashlesha, Magha, Uttara Ashadha, Shravana, Revati |

Different nadi: 8. Same nadi: 0. The tika says same nadi is inauspicious, and same Madhya nadi is fatal.

## भकूटदोषपरिहारः, verse ३४३, p. १६५

Dushta bhakoota is cleared when any one of these is present:

1. एकाधिपत्य — both rashis have the same lord, such as Mesha–Vrishchika or Vrishabha–Tula
2. सबलांशेशमैत्री — mutual friendship of the rashi lords, or of the navamsha lords, including the same navamsha lord
3. राशिवश्यता — vashya score is 2
4. ताराशुद्धि — both tara counts are auspicious
5. ग्रहमैत्री of 5 — both lords are friends, or the lord is the same

The tika says any one of these removes षडाष्टक दोष. मित्रषडाष्टक is the friendly form of the same dosha.

Verse ३४४, pp. १६५–१६६: mutual friendship of the two rashi lords destroys dushta bhakoota. Friendship of the rashi lords together with friendship of the navamsha lords removes gana dosha.

## नाडीगणदोषपरिहारः, verse ३४५, p. १६६

Nadi dosha and gana dosha do not apply when:

- both have the same rashi and different nakshatras, or
- both have the same nakshatra and different rashis

If the nakshatra is the same and the pada differs, the marriage is auspicious.

## Other parihar, verses ३४६–३४७, p. १६६

Verse ३४६: if the rashi lords are friends, gana, yoni, varna, and shadashtaka dosha do not afflict.

Verse ३४७: even if varna, gana, yoni, dirdwadasha, shadashtaka, tara, and navapanchaka dosha are all present, graha maitri alone makes the marriage auspicious. Nadi is not in this list.

## नवपञ्चकपरिहारः, verse ३४८, p. १६७

If the bride’s rashi is 5th from the groom’s, and the groom’s rashi is 9th from the bride’s, navapanchaka dosha becomes auspicious and gives happiness to children and grandchildren.

## Remedy, verses ३५२–३५३, pp. १६७–१६८

State a remedy only when that dosha is still active after parihar.

- Nadi dosha: Mrityunjaya japa, and gold dakshina to Brahmins
- Varna and the other koota doshas: gold dana; cow, cloth, and gold dana remove the dosha

## Verdict used by the app

- **कुण्डली मिल्छ / Matches** — guna total is more than 18, or exactly 18 (madhyama), and no major dosha remains.
- **दोष परिहारसहित मिल्छ / Matches with cancellation** — a major dosha was present and a printed parihar cleared it, and the effective total is at least 18.
- **कुण्डली मिल्दैन / Does not match** — the effective total is below 18, or Nadi dosha, मृत्युषडाष्टक, gana score 0, or another bhakoota dosha remains uncanceled.

Major doshas are Nadi, Bhakoota (including मृत्युषडाष्टक, नवपञ्चक, and द्विर्द्वादश), and Gana score 0.

## Out of scope for the eight-koota score

Pages १६३–१६४ and १६७ also print Varga friendship from the first letter of the name, a prohibition when the groom’s nakshatra is 2nd from the bride’s, and Manglik Mars in houses 1, 4, 7, 8, and 12. Those checks are recorded here and are not part of the 36-guna total.
