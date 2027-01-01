"use client";

import React, { useState } from "react";
import { LaganPlaceFields } from "@/components/LaganPlaceFields";
import type { Lang } from "@/lib/site";

type FormValues = Record<string, string | undefined>;

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <label className="lagan-field">
      <span>{label}</span>
      {children}
    </label>
  );
}

function BirthFields({ prefix, lang, title, values, defaultDate, defaultTime }: { prefix: string; lang: Lang; title: string; values: FormValues; defaultDate: string; defaultTime: string }) {
  const ne = lang !== "en";
  const hi = lang === "hi";
  const tx = (english: string, nepali: string, hindi: string) => (hi ? hindi : ne ? nepali : english);

  return (
    <fieldset className="lagan-birth">
      <legend>{title}</legend>
      <div className="lagan-birth-grid">
        <Field label={tx("Birth date", "जन्म मिति", "जन्म तिथि")}>
          <input type="date" name={`${prefix}Date`} defaultValue={values[`${prefix}Date`] || defaultDate} />
        </Field>
        <Field label={tx("Birth time", "जन्म समय", "जन्म समय")}>
          <input type="time" name={`${prefix}Time`} defaultValue={values[`${prefix}Time`] || defaultTime} />
        </Field>
      </div>
      <LaganPlaceFields lang={lang} prefix={prefix} placeId={values[`${prefix}Place`] ?? ""} />
    </fieldset>
  );
}

function filled(values: FormValues, keys: string[]) {
  return keys.some((key) => Boolean(values[key]?.trim()));
}

function Card({ title, open, children, actions }: { title: string; open: boolean; children: React.ReactNode; actions: React.ReactNode }) {
  return (
    <details className="lagan-card" open={open}>
      <summary>
        <span className="lagan-card-chevron" aria-hidden="true" />
        {title}
      </summary>
      <div className="lagan-card-body">
        {children}
        {actions}
      </div>
    </details>
  );
}

function Toggle({ name, label, checked, onChange }: { name: string; label: string; checked: boolean; onChange: (next: boolean) => void }) {
  return (
    <label className="lagan-toggle">
      <input type="checkbox" name={name} value="1" checked={checked} onChange={(event) => onChange(event.target.checked)} />
      <span>{label}</span>
    </label>
  );
}

export function LaganPersonalForm({
  lang,
  year,
  month,
  day,
  rite = "all",
  values = {},
  defaultDate = "",
  defaultTime = "",
}: {
  lang: Lang;
  year: number;
  month: number;
  day?: string;
  rite?: string;
  values?: FormValues;
  defaultDate?: string;
  defaultTime?: string;
}) {
  const ne = lang !== "en";
  const hi = lang === "hi";
  const tx = (english: string, nepali: string, hindi: string) => (hi ? hindi : ne ? nepali : english);
  const [pregnant, setPregnant] = useState(values.chudaPregnant === "1");
  const [eldest, setEldest] = useState(values.chudaEldest === "1");
  const [brideFirst, setBrideFirst] = useState(values.brideFirst === "1");
  const [groomFirst, setGroomFirst] = useState(values.groomFirst === "1");
  const riteQuery = rite && rite !== "all" ? `&rite=${rite}` : "";
  const clearHref = ne ? `/lagan?bsYear=${year}&bsMonth=${month}${day ? `&day=${day}` : ""}${riteQuery}` : `/lagan?adYear=${year}&adMonth=${month}${day ? `&day=${day}` : ""}${riteQuery}`;
  const showCard = (kind: string) => rite === "all" || rite === kind;
  const actions = (
    <div className="lagan-personal-actions">
      <button className="btn btn-primary" type="submit">{lang === "hi" ? "व्यक्तिगत साइत बनाएँ" : ne ? "व्यक्तिगत साइत बनाउनुहोस्" : "Generate personalized sait"}</button>
      <a className="btn btn-ghost" href={clearHref}>{lang === "hi" ? "साफ़ करें" : ne ? "खाली गर्नुहोस्" : "Clear"}</a>
    </div>
  );
  const birthKeys = (prefix: string) => [`${prefix}Date`, `${prefix}Time`, `${prefix}Place`, `${prefix}Lat`, `${prefix}Lon`, `${prefix}Tz`];

  return (
    <form
      className="lagan-personal"
      method="get"
      action="/lagan"
      onSubmit={(event) => {
        const form = event.currentTarget;
        for (const prefix of ["pasni", "chuda", "owner", "brata", "bride", "groom"]) {
          const place = form.elements.namedItem(`${prefix}Place`) as HTMLInputElement | null;
          const lat = form.elements.namedItem(`${prefix}Lat`) as HTMLInputElement | null;
          if (place?.value || lat?.value) continue;
          const dateInput = form.elements.namedItem(`${prefix}Date`) as HTMLInputElement | null;
          const timeInput = form.elements.namedItem(`${prefix}Time`) as HTMLInputElement | null;
          if (dateInput) dateInput.value = "";
          if (timeInput) timeInput.value = "";
        }
      }}
    >
      <input type="hidden" name={ne ? "bsYear" : "adYear"} value={year} />
      <input type="hidden" name={ne ? "bsMonth" : "adMonth"} value={month} />
      {day ? <input type="hidden" name="day" value={day} /> : null}
      {rite && rite !== "all" ? <input type="hidden" name="rite" value={rite} /> : null}
      <p className="lagan-personal-lead">{tx("Family details are optional. When given, that muhurta's dates are rebuilt with the personal rules.", "पारिवारिक विवरण ऐच्छिक हो। दिएपछि सोही साइतका मिति व्यक्तिगत नियमले फेरि बन्छन्।", "पारिवारिक विवरण वैकल्पिक है। देने पर उसी साइत की तिथियाँ व्यक्तिगत नियमों से फिर बनती हैं।")}</p>

      {showCard("pasni") ? <Card title={tx("Pasni details", "पास्नी विवरण", "अन्नप्राशन विवरण")} open={filled(values, birthKeys("pasni")) || values.pasniSex === "girl"} actions={actions}>
        <BirthFields prefix="pasni" lang={lang} title={tx("Child", "बालक", "बालक")} values={values} defaultDate={defaultDate} defaultTime={defaultTime} />
        <div className="lagan-birth-grid">
          <Field label={tx("Sex", "लिङ्ग", "लिंग")}>
            <select name="pasniSex" defaultValue={values.pasniSex === "girl" ? "girl" : "boy"}>
              <option value="boy">{tx("Boy", "छोरा", "लड़का")}</option>
              <option value="girl">{tx("Girl", "छोरी", "लड़की")}</option>
            </select>
          </Field>
        </div>
      </Card> : null}

      {showCard("chuda") ? <Card title={tx("Chudakarma details", "चूडाकर्म विवरण", "चूड़ाकर्म विवरण")} open={filled(values, [...birthKeys("chuda"), "chudaPregnant", "chudaPregMonth", "chudaEldest"])} actions={actions}>
        <BirthFields prefix="chuda" lang={lang} title={tx("Child", "बालक", "बालक")} values={values} defaultDate={defaultDate} defaultTime={defaultTime} />
        <div className="lagan-toggle-row">
          <Toggle name="chudaPregnant" label={tx("Mother is pregnant now", "आमा अहिले गर्भवती", "माता अभी गर्भवती हैं")} checked={pregnant} onChange={setPregnant} />
          <Toggle name="chudaEldest" label={tx("Eldest son", "जेठो छोरा", "सबसे बड़ा पुत्र")} checked={eldest} onChange={setEldest} />
        </div>
        {pregnant ? (
          <div className="lagan-birth-grid">
            <Field label={tx("Pregnancy month", "गर्भ महिना", "गर्भ का महीना")}>
              <select name="chudaPregMonth" defaultValue={values.chudaPregMonth ?? ""}>
                <option value="">{tx("Choose a month", "महिना छान्नुहोस्", "महीना चुनें")}</option>
                {Array.from({ length: 10 }, (_, index) => (
                  <option key={index + 1} value={String(index + 1)}>{index + 1}</option>
                ))}
              </select>
            </Field>
          </div>
        ) : null}
      </Card> : null}

      {showCard("griha") ? <Card title={tx("Griha Pravesh details", "गृहप्रवेश विवरण", "गृह प्रवेश विवरण")} open={filled(values, ["grihaDoor", "grihaHouse", ...birthKeys("owner")])} actions={actions}>
        <div className="lagan-birth-grid">
          <Field label={tx("Main door", "मुख्य ढोका", "मुख्य द्वार")}>
            <select name="grihaDoor" defaultValue={values.grihaDoor ?? ""}>
              <option value="">{tx("Not given", "थाहा छैन", "पता नहीं")}</option>
              <option value="east">{tx("East", "पूर्व", "पूर्व")}</option>
              <option value="south">{tx("South", "दक्षिण", "दक्षिण")}</option>
              <option value="west">{tx("West", "पश्चिम", "पश्चिम")}</option>
              <option value="north">{tx("North", "उत्तर", "उत्तर")}</option>
            </select>
          </Field>
          <Field label={tx("House", "घर", "घर")}>
            <select name="grihaHouse" defaultValue={values.grihaHouse ?? ""}>
              <option value="">{tx("Not given", "थाहा छैन", "पता नहीं")}</option>
              <option value="new">{tx("New", "नयाँ", "नया")}</option>
              <option value="old">{tx("Old", "पुरानो", "पुराना")}</option>
            </select>
          </Field>
        </div>
        <BirthFields prefix="owner" lang={lang} title={tx("Owner", "घरधनी", "गृहस्वामी")} values={values} defaultDate={defaultDate} defaultTime={defaultTime} />
      </Card> : null}

      {showCard("bratabandha") ? <Card title={tx("Bratabandha details", "व्रतबन्ध विवरण", "व्रतबंध विवरण")} open={filled(values, birthKeys("brata"))} actions={actions}>
        <BirthFields prefix="brata" lang={lang} title={tx("Boy", "बालक", "बालक")} values={values} defaultDate={defaultDate} defaultTime={defaultTime} />
      </Card> : null}

      {showCard("bibaha") ? <Card title={tx("Bibaha details", "विवाह विवरण", "विवाह विवरण")} open={filled(values, [...birthKeys("bride"), ...birthKeys("groom"), "brideFirst", "groomFirst"])} actions={actions}>
        <BirthFields prefix="bride" lang={lang} title={tx("Bride", "दुलही", "वधू")} values={values} defaultDate={defaultDate} defaultTime={defaultTime} />
        <div className="lagan-toggle-row">
          <Toggle name="brideFirst" label={tx("Bride is the first-born", "दुलही जेठी सन्तान", "वधू पहली संतान हैं")} checked={brideFirst} onChange={setBrideFirst} />
        </div>
        <BirthFields prefix="groom" lang={lang} title={tx("Groom", "दुलहा", "वर")} values={values} defaultDate={defaultDate} defaultTime={defaultTime} />
        <div className="lagan-toggle-row">
          <Toggle name="groomFirst" label={tx("Groom is the first-born", "दुलहा जेठो सन्तान", "वर पहली संतान हैं")} checked={groomFirst} onChange={setGroomFirst} />
        </div>
      </Card> : null}
    </form>
  );
}
