"use client";

import { useMemo, useState } from "react";
import { RITUAL_OPTIONS, SERVICE_OPTIONS } from "@/lib/directory-options";
import { countriesInOrder, PLACES } from "@/lib/places";
import type { Lang } from "@/lib/site";

export function RegisterForm({ lang, kind }: { lang: Lang; kind: "pandit" | "jyotish" | "temple" }) {
  const ne = lang !== "en";
  const hi = lang === "hi";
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
    const response = await fetch("/api/register", {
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
        <label htmlFor="full_name">{kind === "temple" ? (ne ? "मन्दिरको नाम" : "Temple name") : ne ? "पूरा नाम" : "Full name"}</label>
        <input id="full_name" name="full_name" required maxLength={120} />
      </div>
      {kind === "temple" ? (
        <div className="field">
          <label htmlFor="deity">{ne ? "देवता / परम्परा" : "Deity / tradition"}</label>
          <input id="deity" name="deity" maxLength={120} />
        </div>
      ) : null}
      <div className="field">
        <label htmlFor="photo_url">{ne ? "फोटो लिङ्क (ऐच्छिक)" : "Photo URL (optional)"}</label>
        <input id="photo_url" name="photo_url" maxLength={300} placeholder="https://" />
      </div>
      {practitioner ? (
        <div className="grid gap-4 md:grid-cols-2">
          <div className="field">
            <label htmlFor="gender">{ne ? "लिङ्ग (ऐच्छिक)" : "Gender (optional)"}</label>
            <select id="gender" name="gender" defaultValue="">
              <option value="">{ne ? "नखुलाउने" : "Prefer not to say"}</option>
              <option value="woman">{ne ? "महिला" : "Woman"}</option>
              <option value="man">{ne ? "पुरुष" : "Man"}</option>
              <option value="other">{ne ? "अन्य" : "Other"}</option>
            </select>
          </div>
          <div className="field">
            <label htmlFor="age">{ne ? "उमेर (ऐच्छिक)" : "Age (optional)"}</label>
            <input id="age" name="age" type="number" min={18} max={120} />
          </div>
          <div className="field">
            <label htmlFor="birth_date">{ne ? "जन्म मिति (ऐच्छिक)" : "Date of birth (optional)"}</label>
            <input id="birth_date" name="birth_date" type="date" />
          </div>
          <div className="field">
            <label htmlFor="gotra">{ne ? "गोत्र (ऐच्छिक)" : "Gotra (optional)"}</label>
            <input id="gotra" name="gotra" maxLength={80} />
          </div>
          <div className="field">
            <label htmlFor="languages">{ne ? "भाषा" : "Languages spoken"}</label>
            <input id="languages" name="languages" required maxLength={160} />
          </div>
          <div className="field">
            <label htmlFor="experience_years">{ne ? "अनुभव वर्ष" : "Years of experience"}</label>
            <input id="experience_years" name="experience_years" type="number" min={0} max={80} />
          </div>
        </div>
      ) : null}
      {practitioner ? (
        <div className="field">
          <label htmlFor="education">{ne ? "शिक्षा / परम्परा (ऐच्छिक)" : "Education / lineage (optional)"}</label>
          <input id="education" name="education" maxLength={200} />
        </div>
      ) : null}
      <div className="field">
        <label htmlFor="bio">{kind === "temple" ? (ne ? "छोटो परिचय" : "Short description") : ne ? "छोटो परिचय" : "Short bio"}</label>
        <textarea id="bio" name="bio" required={practitioner} maxLength={2000} rows={4} />
      </div>
      {practitioner ? (
        <fieldset className="grid gap-2">
          <legend className="font-semibold">{ne ? "भूमिका" : "Role"}</legend>
          <label className="flex items-center gap-2">
            <input type="checkbox" name="role_pandit" defaultChecked={kind === "pandit"} />
            {ne ? "पण्डित / पुरोहित" : "Pandit / priest"}
          </label>
          <label className="flex items-center gap-2">
            <input type="checkbox" name="role_jyotish" defaultChecked={kind === "jyotish"} />
            {ne ? "ज्योतिषी" : "Jyotish"}
          </label>
        </fieldset>
      ) : null}
      {practitioner || kind === "temple" ? (
        <fieldset className="grid gap-2">
          <legend className="font-semibold">{kind === "jyotish" ? (ne ? "सेवा" : "Services") : ne ? "कर्मकाण्ड / पूजा" : "Rituals and pujas"}</legend>
          <div className="grid gap-2 sm:grid-cols-2">
            {(kind === "jyotish" ? SERVICE_OPTIONS : RITUAL_OPTIONS).map(([key, en, nepali]) => (
              <label key={key} className="flex items-center gap-2 text-sm">
                <input type="checkbox" name={kind === "jyotish" ? "services" : "rituals"} value={key} />
                {ne ? nepali : en}
              </label>
            ))}
          </div>
          <input name={kind === "jyotish" ? "services_other" : "rituals_other"} maxLength={160} placeholder={ne ? "अन्य" : "Other"} />
        </fieldset>
      ) : null}
      {kind === "pandit" ? (
        <fieldset className="grid gap-2">
          <legend className="font-semibold">{ne ? "ज्योतिष सेवा (यदि ज्योतिषी पनि हो)" : "Jyotish services, if also a Jyotish"}</legend>
          <div className="grid gap-2 sm:grid-cols-2">
            {SERVICE_OPTIONS.map(([key, en, nepali]) => (
              <label key={key} className="flex items-center gap-2 text-sm">
                <input type="checkbox" name="services" value={key} />
                {ne ? nepali : en}
              </label>
            ))}
          </div>
          <input name="services_other" maxLength={160} placeholder={ne ? "अन्य सेवा" : "Other service"} />
        </fieldset>
      ) : null}
      {kind === "jyotish" ? (
        <fieldset className="grid gap-2">
          <legend className="font-semibold">{ne ? "कर्मकाण्ड (यदि पण्डित पनि हो)" : "Rituals, if also a pandit"}</legend>
          <div className="grid gap-2 sm:grid-cols-2">
            {RITUAL_OPTIONS.map(([key, en, nepali]) => (
              <label key={key} className="flex items-center gap-2 text-sm">
                <input type="checkbox" name="rituals" value={key} />
                {ne ? nepali : en}
              </label>
            ))}
          </div>
          <input name="rituals_other" maxLength={160} placeholder={ne ? "अन्य कर्मकाण्ड" : "Other ritual"} />
        </fieldset>
      ) : null}
      <div className="grid gap-4 md:grid-cols-2">
        <div className="field">
          <label htmlFor="phone">{ne ? "फोन" : "Phone"}</label>
          <input id="phone" name="phone" type="tel" maxLength={24} />
        </div>
        <div className="field">
          <label htmlFor="email">{ne ? "इमेल" : "Email"}</label>
          <input id="email" name="email" type="email" maxLength={160} />
        </div>
        <div className="field">
          <label htmlFor="whatsapp">{ne ? "व्हाट्सएप (ऐच्छिक)" : "WhatsApp (optional)"}</label>
          <input id="whatsapp" name="whatsapp" type="tel" maxLength={24} />
        </div>
        {kind === "temple" ? (
          <div className="field">
            <label htmlFor="website">{ne ? "वेबसाइट (ऐच्छिक)" : "Website (optional)"}</label>
            <input id="website" name="website" maxLength={300} />
          </div>
        ) : null}
      </div>
      {kind === "temple" ? (
        <>
          <div className="field">
            <label htmlFor="contact_person">{ne ? "सम्पर्क व्यक्ति" : "Contact person"}</label>
            <input id="contact_person" name="contact_person" maxLength={120} />
          </div>
          <div className="field">
            <label htmlFor="timings">{ne ? "खुल्ने समय" : "Timings"}</label>
            <input id="timings" name="timings" maxLength={200} />
          </div>
        </>
      ) : null}
      <div className="grid gap-4 md:grid-cols-2">
        <div className="field">
          <label htmlFor="country">{ne ? "देश" : "Country"}</label>
          <select id="country" name="country" value={country} onChange={(event) => setCountry(event.target.value)}>
            {countries.map((item) => (
              <option key={item} value={item}>{item}</option>
            ))}
          </select>
        </div>
        <div className="field">
          <label htmlFor="place_id">{ne ? "राज्य / प्रदेश" : "State / province"}</label>
          <select id="place_id" name="place_id" defaultValue={regions[0]?.id ?? ""}>
            {regions.map((place) => (
              <option key={place.id} value={place.id}>{lang === "en" ? place.city : place.cityNe}</option>
            ))}
          </select>
        </div>
      </div>
      <div className="field">
        <label htmlFor="city">{ne ? "शहर" : "City"}</label>
        <input id="city" name="city" required maxLength={80} />
      </div>
      <div className="field">
        <label htmlFor="address">{ne ? "पूरा ठेगाना" : "Full address"}</label>
        <input id="address" name="address" required maxLength={200} />
      </div>
      {practitioner ? (
        <div className="grid gap-4 md:grid-cols-2">
          <div className="field">
            <label htmlFor="service_radius_km">{ne ? "यात्रा दूरी किलोमिटर (ऐच्छिक)" : "Travel radius in km (optional)"}</label>
            <input id="service_radius_km" name="service_radius_km" type="number" min={0} max={2000} />
          </div>
          <div className="field">
            <label htmlFor="fee_range">{ne ? "शुल्क दायरा (ऐच्छिक)" : "Fee range (optional)"}</label>
            <input id="fee_range" name="fee_range" maxLength={80} />
          </div>
          <label className="flex items-center gap-2">
            <input type="checkbox" name="offers_online" />
            {ne ? "अनलाइन परामर्श गर्छु" : "I offer online consultation"}
          </label>
        </div>
      ) : null}
      <label className="flex items-center gap-2">
        <input type="checkbox" name="show_phone" />
        {ne ? "फोन सार्वजनिक देखाउने" : "Show my phone publicly"}
      </label>
      <label className="flex items-center gap-2">
        <input type="checkbox" name="show_email" />
        {ne ? "इमेल सार्वजनिक देखाउने" : "Show my email publicly"}
      </label>
      <label className="flex items-center gap-2">
        <input type="checkbox" name="show_whatsapp" />
        {ne ? "व्हाट्सएप सार्वजनिक देखाउने" : "Show my WhatsApp publicly"}
      </label>
      <label className="flex items-center gap-2">
        <input type="checkbox" name="consent_public" required />
        {ne ? "स्वीकृत भएपछि मेरो विवरण सार्वजनिक गर्न सहमत छु।" : "I agree to show this information publicly after approval."}
      </label>
      {error ? <p role="alert">{error}</p> : null}
      <button className="btn btn-primary w-fit" type="submit" disabled={status === "sending"}>
        {ne ? "दर्ता पठाउनुहोस्" : "Submit registration"}
      </button>
    </form>
  );
}
