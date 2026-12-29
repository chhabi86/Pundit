"use client";

import { useMemo, useState } from "react";
import { RITUAL_OPTIONS, SERVICE_OPTIONS, labelFor } from "@/lib/directory-options";
import { countriesInOrder, PLACES } from "@/lib/places";
import type { Lang } from "@/lib/site";

export function RegisterForm({ lang, kind }: { lang: Lang; kind: "pandit" | "jyotish" | "temple" }) {
  const ne = lang !== "en";
  const hi = lang === "hi";
  const tx = (english: string, nepali: string, hindi: string) => (hi ? hindi : ne ? nepali : english);
  const [status, setStatus] = useState<"idle" | "sending" | "done" | "error">("idle");
  const [error, setError] = useState("");
  const [country, setCountry] = useState("United States");
  const countries = useMemo(() => countriesInOrder(), []);
  const regions = PLACES.filter((place) => place.country === country);

  async function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setStatus("sending");
    setError("");
    const form = new FormData(event.currentTarget);
    const place = PLACES.find((item) => item.id === String(form.get("place_id") ?? ""));
    const payload = {
      lang,
      kind: kind === "temple" ? "temple" : "practitioner",
      company_website: form.get("company_website"),
      full_name: form.get("full_name"),
      photo_url: form.get("photo_url"),
      gender: form.get("gender"),
      birth_date: form.get("birth_date"),
      age: form.get("age"),
      languages: form.get("languages"),
      gotra: form.get("gotra"),
      experience_years: form.get("experience_years"),
      education: form.get("education"),
      bio: form.get("bio"),
      phone: form.get("phone"),
      email: form.get("email"),
      whatsapp: form.get("whatsapp"),
      country: form.get("country"),
      region: place ? (lang === "en" ? place.city : place.cityNe) : form.get("region"),
      city: form.get("city"),
      place_id: form.get("place_id"),
      address: form.get("address"),
      service_radius_km: form.get("service_radius_km"),
      offers_online: form.get("offers_online") === "on",
      fee_range: form.get("fee_range"),
      role_pandit: kind === "pandit" || form.get("role_pandit") === "on",
      role_jyotish: kind === "jyotish" || form.get("role_jyotish") === "on",
      rituals: form.getAll("rituals"),
      rituals_other: form.get("rituals_other"),
      services: form.getAll("services"),
      services_other: form.get("services_other"),
      deity: form.get("deity"),
      website: form.get("website"),
      contact_person: form.get("contact_person"),
      timings: form.get("timings"),
      show_phone: form.get("show_phone") === "on",
      show_email: form.get("show_email") === "on",
      show_whatsapp: form.get("show_whatsapp") === "on",
      consent_public: form.get("consent_public") === "on",
    };
    const response = await fetch("/api/forms/register", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify(payload),
    });
    const result = (await response.json().catch(() => ({}))) as { error?: string };
    if (!response.ok) {
      setStatus("error");
      setError(result.error || (hi ? "पंजीकरण नहीं भेजा जा सका।" : ne ? "दर्ता पठाउन सकिएन।" : "The registration could not be sent."));
      return;
    }
    setStatus("done");
  }

  if (status === "done") {
    return (
      <div className="card p-6" role="status">
        <h2 className="font-serif text-3xl text-indigo">{hi ? "पंजीकरण मिल गया" : ne ? "दर्ता प्राप्त भयो" : "Registration received"}</h2>
        <p className="mt-3 leading-7">
          {hi
            ? "धन्यवाद। प्रोफ़ाइल स्वीकृति की प्रतीक्षा में है और स्वीकृति तक सार्वजनिक सूची में नहीं दिखती।"
            : ne
            ? "धन्यवाद। प्रोफाइल स्वीकृतिको प्रतीक्षामा छ र स्वीकृत नभएसम्म सार्वजनिक सूचीमा देखिँदैन।"
            : "Thank you. The profile is pending approval and stays hidden until it is approved."}
        </p>
      </div>
    );
  }

  const practitioner = kind !== "temple";

  return (
    <form className="card grid gap-4 p-6" onSubmit={onSubmit}>
      <input className="hidden" tabIndex={-1} autoComplete="off" name="company_website" aria-hidden="true" />
      <div className="field">
        <label htmlFor="full_name">{kind === "temple" ? tx("Temple name", "मन्दिरको नाम", "मंदिर का नाम") : tx("Full name", "पूरा नाम", "पूरा नाम")}</label>
        <input id="full_name" name="full_name" required maxLength={120} />
      </div>
      {kind === "temple" ? (
        <div className="field">
          <label htmlFor="deity">{tx("Deity / tradition", "देवता / परम्परा", "देवता / परंपरा")}</label>
          <input id="deity" name="deity" maxLength={120} />
        </div>
      ) : null}
      <div className="field">
        <label htmlFor="photo_url">{tx("Photo URL (optional)", "फोटो लिङ्क (ऐच्छिक)", "फ़ोटो लिंक (वैकल्पिक)")}</label>
        <input id="photo_url" name="photo_url" maxLength={300} placeholder="https://" />
      </div>
      {practitioner ? (
        <div className="grid gap-4 md:grid-cols-2">
          <div className="field">
            <label htmlFor="gender">{tx("Gender (optional)", "लिङ्ग (ऐच्छिक)", "लिंग (वैकल्पिक)")}</label>
            <select id="gender" name="gender" defaultValue="">
              <option value="">{tx("Prefer not to say", "नखुलाउने", "नहीं बताना")}</option>
              <option value="woman">{tx("Woman", "महिला", "महिला")}</option>
              <option value="man">{tx("Man", "पुरुष", "पुरुष")}</option>
              <option value="other">{tx("Other", "अन्य", "अन्य")}</option>
            </select>
          </div>
          <div className="field">
            <label htmlFor="age">{tx("Age (optional)", "उमेर (ऐच्छिक)", "आयु (वैकल्पिक)")}</label>
            <input id="age" name="age" type="number" min={18} max={120} />
          </div>
          <div className="field">
            <label htmlFor="birth_date">{tx("Date of birth (optional)", "जन्म मिति (ऐच्छिक)", "जन्म तिथि (वैकल्पिक)")}</label>
            <input id="birth_date" name="birth_date" type="date" />
          </div>
          <div className="field">
            <label htmlFor="gotra">{tx("Gotra (optional)", "गोत्र (ऐच्छिक)", "गोत्र (वैकल्पिक)")}</label>
            <input id="gotra" name="gotra" maxLength={80} />
          </div>
          <div className="field">
            <label htmlFor="languages">{tx("Languages spoken", "भाषा", "भाषाएँ")}</label>
            <input id="languages" name="languages" required maxLength={160} />
          </div>
          <div className="field">
            <label htmlFor="experience_years">{tx("Years of experience", "अनुभव वर्ष", "अनुभव के वर्ष")}</label>
            <input id="experience_years" name="experience_years" type="number" min={0} max={80} />
          </div>
        </div>
      ) : null}
      {practitioner ? (
        <div className="field">
          <label htmlFor="education">{tx("Education / lineage (optional)", "शिक्षा / परम्परा (ऐच्छिक)", "शिक्षा / परंपरा (वैकल्पिक)")}</label>
          <input id="education" name="education" maxLength={200} />
        </div>
      ) : null}
      <div className="field">
        <label htmlFor="bio">{kind === "temple" ? tx("Short description", "छोटो परिचय", "संक्षिप्त परिचय") : tx("Short bio", "छोटो परिचय", "संक्षिप्त परिचय")}</label>
        <textarea id="bio" name="bio" required={practitioner} maxLength={2000} rows={4} />
      </div>
      {practitioner ? (
        <fieldset className="grid gap-2">
          <legend className="font-semibold">{tx("Role", "भूमिका", "भूमिका")}</legend>
          <label className="flex items-center gap-2">
            <input type="checkbox" name="role_pandit" defaultChecked={kind === "pandit"} />
            {tx("Pandit / priest", "पण्डित / पुरोहित", "पंडित / पुरोहित")}
          </label>
          <label className="flex items-center gap-2">
            <input type="checkbox" name="role_jyotish" defaultChecked={kind === "jyotish"} />
            {tx("Jyotish", "ज्योतिषी", "ज्योतिष")}
          </label>
        </fieldset>
      ) : null}
      {practitioner || kind === "temple" ? (
        <fieldset className="grid gap-2">
          <legend className="font-semibold">{kind === "jyotish" ? tx("Services", "सेवा", "सेवाएँ") : tx("Rituals and pujas", "कर्मकाण्ड / पूजा", "कर्म / पूजा")}</legend>
          <div className="grid gap-2 sm:grid-cols-2">
            {(kind === "jyotish" ? SERVICE_OPTIONS : RITUAL_OPTIONS).map(([key]) => (
              <label key={key} className="flex items-center gap-2 text-sm">
                <input type="checkbox" name={kind === "jyotish" ? "services" : "rituals"} value={key} />
                {labelFor(kind === "jyotish" ? SERVICE_OPTIONS : RITUAL_OPTIONS, key, lang)}
              </label>
            ))}
          </div>
          <input name={kind === "jyotish" ? "services_other" : "rituals_other"} maxLength={160} placeholder={tx("Other", "अन्य", "अन्य")} />
        </fieldset>
      ) : null}
      {kind === "pandit" ? (
        <fieldset className="grid gap-2">
          <legend className="font-semibold">{tx("Jyotish services, if also a Jyotish", "ज्योतिष सेवा (यदि ज्योतिषी पनि हो)", "ज्योतिष सेवाएँ, यदि ज्योतिष भी हैं")}</legend>
          <div className="grid gap-2 sm:grid-cols-2">
            {SERVICE_OPTIONS.map(([key]) => (
              <label key={key} className="flex items-center gap-2 text-sm">
                <input type="checkbox" name="services" value={key} />
                {labelFor(SERVICE_OPTIONS, key, lang)}
              </label>
            ))}
          </div>
          <input name="services_other" maxLength={160} placeholder={tx("Other service", "अन्य सेवा", "अन्य सेवा")} />
        </fieldset>
      ) : null}
      {kind === "jyotish" ? (
        <fieldset className="grid gap-2">
          <legend className="font-semibold">{tx("Rituals, if also a pandit", "कर्मकाण्ड (यदि पण्डित पनि हो)", "कर्म, यदि पंडित भी हैं")}</legend>
          <div className="grid gap-2 sm:grid-cols-2">
            {RITUAL_OPTIONS.map(([key]) => (
              <label key={key} className="flex items-center gap-2 text-sm">
                <input type="checkbox" name="rituals" value={key} />
                {labelFor(RITUAL_OPTIONS, key, lang)}
              </label>
            ))}
          </div>
          <input name="rituals_other" maxLength={160} placeholder={tx("Other ritual", "अन्य कर्मकाण्ड", "अन्य कर्म")} />
        </fieldset>
      ) : null}
      <div className="grid gap-4 md:grid-cols-2">
        <div className="field">
          <label htmlFor="phone">{tx("Phone", "फोन", "फ़ोन")}</label>
          <input id="phone" name="phone" type="tel" maxLength={24} />
        </div>
        <div className="field">
          <label htmlFor="email">{tx("Email", "इमेल", "ईमेल")}</label>
          <input id="email" name="email" type="email" maxLength={160} />
        </div>
        <div className="field">
          <label htmlFor="whatsapp">{tx("WhatsApp (optional)", "व्हाट्सएप (ऐच्छिक)", "व्हाट्सऐप (वैकल्पिक)")}</label>
          <input id="whatsapp" name="whatsapp" type="tel" maxLength={24} />
        </div>
        {kind === "temple" ? (
          <div className="field">
            <label htmlFor="website">{tx("Website (optional)", "वेबसाइट (ऐच्छिक)", "वेबसाइट (वैकल्पिक)")}</label>
            <input id="website" name="website" maxLength={300} />
          </div>
        ) : null}
      </div>
      {kind === "temple" ? (
        <>
          <div className="field">
            <label htmlFor="contact_person">{tx("Contact person", "सम्पर्क व्यक्ति", "संपर्क व्यक्ति")}</label>
            <input id="contact_person" name="contact_person" maxLength={120} />
          </div>
          <div className="field">
            <label htmlFor="timings">{tx("Timings", "खुल्ने समय", "खुलने का समय")}</label>
            <input id="timings" name="timings" maxLength={200} />
          </div>
        </>
      ) : null}
      <div className="grid gap-4 md:grid-cols-2">
        <div className="field">
          <label htmlFor="country">{tx("Country", "देश", "देश")}</label>
          <select id="country" name="country" value={country} onChange={(event) => setCountry(event.target.value)}>
            {countries.map((item) => (
              <option key={item} value={item}>{item}</option>
            ))}
          </select>
        </div>
        <div className="field">
          <label htmlFor="place_id">{tx("State / province", "राज्य / प्रदेश", "राज्य / प्रांत")}</label>
          <select id="place_id" name="place_id" defaultValue={regions[0]?.id ?? ""}>
            {regions.map((place) => (
              <option key={place.id} value={place.id}>{lang === "en" ? place.city : place.cityNe}</option>
            ))}
          </select>
        </div>
      </div>
      <div className="field">
        <label htmlFor="city">{tx("City", "शहर", "शहर")}</label>
        <input id="city" name="city" required maxLength={80} />
      </div>
      <div className="field">
        <label htmlFor="address">{tx("Full address", "पूरा ठेगाना", "पूरा पता")}</label>
        <input id="address" name="address" required maxLength={200} />
      </div>
      {practitioner ? (
        <div className="grid gap-4 md:grid-cols-2">
          <div className="field">
            <label htmlFor="service_radius_km">{tx("Travel radius in km (optional)", "यात्रा दूरी किलोमिटर (ऐच्छिक)", "यात्रा दूरी किलोमीटर (वैकल्पिक)")}</label>
            <input id="service_radius_km" name="service_radius_km" type="number" min={0} max={2000} />
          </div>
          <div className="field">
            <label htmlFor="fee_range">{tx("Fee range (optional)", "शुल्क दायरा (ऐच्छिक)", "शुल्क सीमा (वैकल्पिक)")}</label>
            <input id="fee_range" name="fee_range" maxLength={80} />
          </div>
          <label className="flex items-center gap-2">
            <input type="checkbox" name="offers_online" />
            {tx("I offer online consultation", "अनलाइन परामर्श गर्छु", "मैं ऑनलाइन परामर्श देता/देती हूँ")}
          </label>
        </div>
      ) : null}
      <label className="flex items-center gap-2">
        <input type="checkbox" name="show_phone" />
        {tx("Show my phone publicly", "फोन सार्वजनिक देखाउने", "फ़ोन सार्वजनिक दिखाएँ")}
      </label>
      <label className="flex items-center gap-2">
        <input type="checkbox" name="show_email" />
        {tx("Show my email publicly", "इमेल सार्वजनिक देखाउने", "ईमेल सार्वजनिक दिखाएँ")}
      </label>
      <label className="flex items-center gap-2">
        <input type="checkbox" name="show_whatsapp" />
        {tx("Show my WhatsApp publicly", "व्हाट्सएप सार्वजनिक देखाउने", "व्हाट्सऐप सार्वजनिक दिखाएँ")}
      </label>
      <label className="flex items-center gap-2">
        <input type="checkbox" name="consent_public" required />
        {tx("I agree to show this information publicly after approval.", "स्वीकृत भएपछि मेरो विवरण सार्वजनिक गर्न सहमत छु।", "स्वीकृति के बाद यह जानकारी सार्वजनिक करने के लिए सहमत हूँ।")}
      </label>
      {error ? <p role="alert">{error}</p> : null}
      <button className="btn btn-primary w-fit" type="submit" disabled={status === "sending"}>
        {tx("Submit registration", "दर्ता पठाउनुहोस्", "पंजीकरण भेजें")}
      </button>
    </form>
  );
}
