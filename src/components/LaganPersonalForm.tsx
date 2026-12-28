import type { Lang } from "@/lib/site";
import { PLACES } from "@/lib/places";

function BirthFields({ prefix, lang, title }: { prefix: string; lang: Lang; title: string }) {
  const ne = lang === "ne";
  return (
    <fieldset>
      <legend>{title}</legend>
      <label>{ne ? "जन्म मिति" : "Birth date"} <input type="date" name={`${prefix}Date`} /></label>
      <label>{ne ? "जन्म समय" : "Birth time"} <input type="time" name={`${prefix}Time`} /></label>
      <label>
        {ne ? "जन्म स्थान" : "Birth place"}
        <select name={`${prefix}Place`} defaultValue="">
          <option value="">{ne ? "स्थान छान्नुहोस्" : "Choose a place"}</option>
          {PLACES.map((place) => (
            <option key={place.id} value={place.id}>{ne ? `${place.cityNe}, ${place.countryNe}` : `${place.city}, ${place.country}`}</option>
          ))}
        </select>
      </label>
      <label>{ne ? "अक्षांश" : "Latitude"} <input name={`${prefix}Lat`} inputMode="decimal" /></label>
      <label>{ne ? "देशान्तर" : "Longitude"} <input name={`${prefix}Lon`} inputMode="decimal" /></label>
      <label>{ne ? "समय क्षेत्र" : "Time zone"} <input name={`${prefix}Tz`} placeholder="America/New_York" /></label>
    </fieldset>
  );
}

export function LaganPersonalForm({ lang, year, month }: { lang: Lang; year: number; month: number }) {
  const ne = lang === "ne";
  return (
    <form className="lagan-personal" method="get" action="/lagan">
      <input type="hidden" name="bsYear" value={year} />
      <input type="hidden" name="bsMonth" value={month} />
      <p>{ne ? "पारिवारिक विवरण ऐच्छिक हो। दिएपछि सोही साइतका मिति व्यक्तिगत नियमले फेरि बन्छन्।" : "Family details are optional. When given, that muhurta's dates are rebuilt with the personal rules."}</p>
      <details>
        <summary>{ne ? "पास्नी विवरण" : "Pasni details"}</summary>
        <BirthFields prefix="pasni" lang={lang} title={ne ? "बालक" : "Child"} />
        <label>{ne ? "लिङ्ग" : "Sex"} <select name="pasniSex" defaultValue="boy"><option value="boy">{ne ? "छोरा" : "Boy"}</option><option value="girl">{ne ? "छोरी" : "Girl"}</option></select></label>
      </details>
      <details>
        <summary>{ne ? "चूडाकर्म विवरण" : "Chudakarma details"}</summary>
        <BirthFields prefix="chuda" lang={lang} title={ne ? "बालक" : "Child"} />
        <label><input type="checkbox" name="chudaPregnant" value="1" /> {ne ? "आमा अहिले गर्भवती" : "Mother is pregnant now"}</label>
        <label>{ne ? "गर्भ महिना" : "Pregnancy month"} <input type="number" name="chudaPregMonth" min="1" max="10" /></label>
        <label><input type="checkbox" name="chudaEldest" value="1" /> {ne ? "जेठो छोरा" : "Eldest son"}</label>
      </details>
      <details>
        <summary>{ne ? "गृहप्रवेश विवरण" : "Griha Pravesh details"}</summary>
        <label>{ne ? "मुख्य ढोका" : "Main door"} <select name="grihaDoor" defaultValue=""><option value="">{ne ? "थाहा छैन" : "Not given"}</option><option value="east">{ne ? "पूर्व" : "East"}</option><option value="south">{ne ? "दक्षिण" : "South"}</option><option value="west">{ne ? "पश्चिम" : "West"}</option><option value="north">{ne ? "उत्तर" : "North"}</option></select></label>
        <label>{ne ? "घर" : "House"} <select name="grihaHouse" defaultValue=""><option value="">{ne ? "थाहा छैन" : "Not given"}</option><option value="new">{ne ? "नयाँ" : "New"}</option><option value="old">{ne ? "पुरानो" : "Old"}</option></select></label>
        <BirthFields prefix="owner" lang={lang} title={ne ? "घरधनी" : "Owner"} />
      </details>
      <details>
        <summary>{ne ? "व्रतबन्ध विवरण" : "Bratabandha details"}</summary>
        <BirthFields prefix="brata" lang={lang} title={ne ? "बालक" : "Boy"} />
      </details>
      <details>
        <summary>{ne ? "विवाह विवरण" : "Bibaha details"}</summary>
        <BirthFields prefix="bride" lang={lang} title={ne ? "दुलही" : "Bride"} />
        <label><input type="checkbox" name="brideFirst" value="1" /> {ne ? "दुलही जेठी सन्तान" : "Bride is the first-born"}</label>
        <BirthFields prefix="groom" lang={lang} title={ne ? "दुलहा" : "Groom"} />
        <label><input type="checkbox" name="groomFirst" value="1" /> {ne ? "दुलहा जेठो सन्तान" : "Groom is the first-born"}</label>
      </details>
      <button type="submit">{ne ? "व्यक्तिगत साइत बनाउनुहोस्" : "Apply personal details"}</button>
    </form>
  );
}
