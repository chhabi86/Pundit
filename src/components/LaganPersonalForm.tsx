"use client";

import React, { useMemo, useState } from "react";
import type { Lang } from "@/lib/site";
import { PLACES, placeLabel } from "@/lib/places";

type FormValues = Record<string, string | undefined>;

type BirthPlace = {
  id: string;
  label: string;
  latitude: number;
  longitude: number;
  timeZone: string;
};

function placesFor(lang: Lang): BirthPlace[] {
  return PLACES.map((place) => ({
    id: place.id,
    label: placeLabel(place, lang),
    latitude: place.latitude,
    longitude: place.longitude,
    timeZone: place.timeZone,
  }));
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <label className="lagan-field">
      <span>{label}</span>
      {children}
    </label>
  );
}

function BirthFields({ prefix, lang, title, values, places }: { prefix: string; lang: Lang; title: string; values: FormValues; places: BirthPlace[] }) {
  const ne = lang === "ne";
  const initialPlace = places.find((place) => place.id === (values[`${prefix}Place`] ?? ""));
  const [placeId, setPlaceId] = useState(initialPlace?.id ?? "");
  const [query, setQuery] = useState(initialPlace?.label ?? "");
  const [open, setOpen] = useState(false);
  const [lat, setLat] = useState(values[`${prefix}Lat`] || (initialPlace ? String(initialPlace.latitude) : ""));
  const [lon, setLon] = useState(values[`${prefix}Lon`] || (initialPlace ? String(initialPlace.longitude) : ""));
  const [tz, setTz] = useState(values[`${prefix}Tz`] || initialPlace?.timeZone || "");
  const matches = useMemo(() => {
    const needle = query.trim().toLowerCase();
    const list = needle ? places.filter((place) => place.label.toLowerCase().includes(needle) || place.id.includes(needle)) : places;
    return list.slice(0, 12);
  }, [places, query]);

  function choose(place: BirthPlace) {
    setPlaceId(place.id);
    setQuery(place.label);
    setLat(String(place.latitude));
    setLon(String(place.longitude));
    setTz(place.timeZone);
    setOpen(false);
  }

  return (
    <fieldset className="lagan-birth">
      <legend>{title}</legend>
      <div className="lagan-birth-grid">
        <Field label={ne ? "जन्म मिति" : "Birth date"}>
          <input type="date" name={`${prefix}Date`} defaultValue={values[`${prefix}Date`] ?? ""} />
        </Field>
        <Field label={ne ? "जन्म समय" : "Birth time"}>
          <input type="time" name={`${prefix}Time`} defaultValue={values[`${prefix}Time`] ?? ""} />
        </Field>
        <div className="lagan-field lagan-place-field">
          <span id={`${prefix}-place-label`}>{ne ? "जन्म स्थान" : "Birth place"}</span>
          <input type="hidden" name={`${prefix}Place`} value={placeId} />
          <input
            role="combobox"
            aria-labelledby={`${prefix}-place-label`}
            aria-expanded={open}
            aria-autocomplete="list"
            aria-controls={`${prefix}-place-list`}
            autoComplete="off"
            placeholder={ne ? "देश वा स्थान लेख्नुहोस्" : "Type a country or place"}
            value={query}
            onChange={(event) => {
              setQuery(event.target.value);
              setPlaceId("");
              setOpen(true);
            }}
            onFocus={() => setOpen(true)}
            onBlur={() => window.setTimeout(() => setOpen(false), 120)}
          />
          {open ? (
            <ul id={`${prefix}-place-list`} className="lagan-place-list" role="listbox">
              {matches.length ? matches.map((place) => (
                <li key={place.id}>
                  <button type="button" role="option" aria-selected={place.id === placeId} onMouseDown={(event) => event.preventDefault()} onClick={() => choose(place)}>
                    {place.label}
                  </button>
                </li>
              )) : <li className="lagan-place-empty">{ne ? "कुनै स्थान भेटिएन" : "No matching place"}</li>}
            </ul>
          ) : null}
        </div>
        <Field label={ne ? "अक्षांश" : "Latitude"}>
          <input name={`${prefix}Lat`} inputMode="decimal" value={lat} onChange={(event) => setLat(event.target.value)} />
        </Field>
        <Field label={ne ? "देशान्तर" : "Longitude"}>
          <input name={`${prefix}Lon`} inputMode="decimal" value={lon} onChange={(event) => setLon(event.target.value)} />
        </Field>
        <Field label={ne ? "समय क्षेत्र" : "Time zone"}>
          <input name={`${prefix}Tz`} placeholder="America/New_York" value={tz} onChange={(event) => setTz(event.target.value)} />
        </Field>
      </div>
    </fieldset>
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
  values = {},
}: {
  lang: Lang;
  year: number;
  month: number;
  day?: string;
  values?: FormValues;
}) {
  const ne = lang === "ne";
  const places = useMemo(() => placesFor(lang), [lang]);
  const [pregnant, setPregnant] = useState(values.chudaPregnant === "1");
  const [eldest, setEldest] = useState(values.chudaEldest === "1");
  const [brideFirst, setBrideFirst] = useState(values.brideFirst === "1");
  const [groomFirst, setGroomFirst] = useState(values.groomFirst === "1");
  const clearHref = `/lagan?bsYear=${year}&bsMonth=${month}${day ? `&day=${day}` : ""}`;

  return (
    <form className="lagan-personal" method="get" action="/lagan">
      <input type="hidden" name="bsYear" value={year} />
      <input type="hidden" name="bsMonth" value={month} />
      {day ? <input type="hidden" name="day" value={day} /> : null}
      <p className="lagan-personal-lead">{ne ? "पारिवारिक विवरण ऐच्छिक हो। दिएपछि सोही साइतका मिति व्यक्तिगत नियमले फेरि बन्छन्।" : "Family details are optional. When given, that muhurta's dates are rebuilt with the personal rules."}</p>

      <section className="lagan-card">
        <h2>{ne ? "पास्नी विवरण" : "Pasni details"}</h2>
        <BirthFields prefix="pasni" lang={lang} title={ne ? "बालक" : "Child"} values={values} places={places} />
        <div className="lagan-birth-grid">
          <Field label={ne ? "लिङ्ग" : "Sex"}>
            <select name="pasniSex" defaultValue={values.pasniSex === "girl" ? "girl" : "boy"}>
              <option value="boy">{ne ? "छोरा" : "Boy"}</option>
              <option value="girl">{ne ? "छोरी" : "Girl"}</option>
            </select>
          </Field>
        </div>
      </section>

      <section className="lagan-card">
        <h2>{ne ? "चूडाकर्म विवरण" : "Chudakarma details"}</h2>
        <BirthFields prefix="chuda" lang={lang} title={ne ? "बालक" : "Child"} values={values} places={places} />
        <div className="lagan-toggle-row">
          <Toggle name="chudaPregnant" label={ne ? "आमा अहिले गर्भवती" : "Mother is pregnant now"} checked={pregnant} onChange={setPregnant} />
          <Toggle name="chudaEldest" label={ne ? "जेठो छोरा" : "Eldest son"} checked={eldest} onChange={setEldest} />
        </div>
        {pregnant ? (
          <div className="lagan-birth-grid">
            <Field label={ne ? "गर्भ महिना" : "Pregnancy month"}>
              <select name="chudaPregMonth" defaultValue={values.chudaPregMonth ?? ""}>
                <option value="">{ne ? "महिना छान्नुहोस्" : "Choose a month"}</option>
                {Array.from({ length: 10 }, (_, index) => (
                  <option key={index + 1} value={String(index + 1)}>{index + 1}</option>
                ))}
              </select>
            </Field>
          </div>
        ) : null}
      </section>

      <section className="lagan-card">
        <h2>{ne ? "गृहप्रवेश विवरण" : "Griha Pravesh details"}</h2>
        <div className="lagan-birth-grid">
          <Field label={ne ? "मुख्य ढोका" : "Main door"}>
            <select name="grihaDoor" defaultValue={values.grihaDoor ?? ""}>
              <option value="">{ne ? "थाहा छैन" : "Not given"}</option>
              <option value="east">{ne ? "पूर्व" : "East"}</option>
              <option value="south">{ne ? "दक्षिण" : "South"}</option>
              <option value="west">{ne ? "पश्चिम" : "West"}</option>
              <option value="north">{ne ? "उत्तर" : "North"}</option>
            </select>
          </Field>
          <Field label={ne ? "घर" : "House"}>
            <select name="grihaHouse" defaultValue={values.grihaHouse ?? ""}>
              <option value="">{ne ? "थाहा छैन" : "Not given"}</option>
              <option value="new">{ne ? "नयाँ" : "New"}</option>
              <option value="old">{ne ? "पुरानो" : "Old"}</option>
            </select>
          </Field>
        </div>
        <BirthFields prefix="owner" lang={lang} title={ne ? "घरधनी" : "Owner"} values={values} places={places} />
      </section>

      <section className="lagan-card">
        <h2>{ne ? "व्रतबन्ध विवरण" : "Bratabandha details"}</h2>
        <BirthFields prefix="brata" lang={lang} title={ne ? "बालक" : "Boy"} values={values} places={places} />
      </section>

      <section className="lagan-card">
        <h2>{ne ? "विवाह विवरण" : "Bibaha details"}</h2>
        <BirthFields prefix="bride" lang={lang} title={ne ? "दुलही" : "Bride"} values={values} places={places} />
        <div className="lagan-toggle-row">
          <Toggle name="brideFirst" label={ne ? "दुलही जेठी सन्तान" : "Bride is the first-born"} checked={brideFirst} onChange={setBrideFirst} />
        </div>
        <BirthFields prefix="groom" lang={lang} title={ne ? "दुलहा" : "Groom"} values={values} places={places} />
        <div className="lagan-toggle-row">
          <Toggle name="groomFirst" label={ne ? "दुलहा जेठो सन्तान" : "Groom is the first-born"} checked={groomFirst} onChange={setGroomFirst} />
        </div>
      </section>

      <div className="lagan-personal-actions">
        <button className="btn btn-primary" type="submit">{ne ? "व्यक्तिगत साइत बनाउनुहोस्" : "Generate personalized sait"}</button>
        <a className="btn btn-ghost" href={clearHref}>{ne ? "खाली गर्नुहोस्" : "Clear"}</a>
      </div>
    </form>
  );
}
