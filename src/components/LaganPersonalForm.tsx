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

function BirthFields({ prefix, lang, title, values, places, defaultDate, defaultTime }: { prefix: string; lang: Lang; title: string; values: FormValues; places: BirthPlace[]; defaultDate: string; defaultTime: string }) {
  const ne = lang !== "en";
  const initialPlace = places.find((place) => place.id === (values[`${prefix}Place`] ?? ""));
  const [placeId, setPlaceId] = useState(initialPlace?.id ?? "");
  const [query, setQuery] = useState(initialPlace?.label ?? values[`${prefix}PlaceQuery`] ?? "");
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
          <input type="date" name={`${prefix}Date`} defaultValue={values[`${prefix}Date`] || defaultDate} />
        </Field>
        <Field label={ne ? "जन्म समय" : "Birth time"}>
          <input type="time" name={`${prefix}Time`} defaultValue={values[`${prefix}Time`] || defaultTime} />
        </Field>
        <div
          className="lagan-field lagan-place-field"
          onBlur={(event) => {
            if (!event.currentTarget.contains(event.relatedTarget as Node | null)) setOpen(false);
          }}
        >
          <span id={`${prefix}-place-label`}>{ne ? "जन्म स्थान" : "Birth place"}</span>
          <input type="hidden" name={`${prefix}Place`} value={placeId} />
          <input type="hidden" name={`${prefix}PlaceQuery`} value={placeId ? "" : query.trim()} />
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
              if (placeId) {
                setLat("");
                setLon("");
                setTz("");
              }
              setPlaceId("");
              setOpen(true);
            }}
            onFocus={() => setOpen(true)}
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
  values = {},
  defaultDate = "",
  defaultTime = "",
}: {
  lang: Lang;
  year: number;
  month: number;
  day?: string;
  values?: FormValues;
  defaultDate?: string;
  defaultTime?: string;
}) {
  const ne = lang !== "en";
  const places = useMemo(() => placesFor(lang), [lang]);
  const [pregnant, setPregnant] = useState(values.chudaPregnant === "1");
  const [eldest, setEldest] = useState(values.chudaEldest === "1");
  const [brideFirst, setBrideFirst] = useState(values.brideFirst === "1");
  const [groomFirst, setGroomFirst] = useState(values.groomFirst === "1");
  const clearHref = ne ? `/lagan?bsYear=${year}&bsMonth=${month}${day ? `&day=${day}` : ""}` : `/lagan?adYear=${year}&adMonth=${month}${day ? `&day=${day}` : ""}`;
  const actions = (
    <div className="lagan-personal-actions">
      <button className="btn btn-primary" type="submit">{lang === "hi" ? "व्यक्तिगत साइत बनाएँ" : ne ? "व्यक्तिगत साइत बनाउनुहोस्" : "Generate personalized sait"}</button>
      <a className="btn btn-ghost" href={clearHref}>{lang === "hi" ? "साफ़ करें" : ne ? "खाली गर्नुहोस्" : "Clear"}</a>
    </div>
  );
  const birthKeys = (prefix: string) => [`${prefix}Date`, `${prefix}Time`, `${prefix}Place`, `${prefix}PlaceQuery`, `${prefix}Lat`, `${prefix}Lon`, `${prefix}Tz`];

  return (
    <form
      className="lagan-personal"
      method="get"
      action="/lagan"
      onSubmit={(event) => {
        const form = event.currentTarget;
        for (const prefix of ["pasni", "chuda", "owner", "brata", "bride", "groom"]) {
          const place = form.elements.namedItem(`${prefix}Place`) as HTMLInputElement | null;
          const query = form.elements.namedItem(`${prefix}PlaceQuery`) as HTMLInputElement | null;
          const lat = form.elements.namedItem(`${prefix}Lat`) as HTMLInputElement | null;
          if (place?.value || query?.value || lat?.value) continue;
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
      <p className="lagan-personal-lead">{ne ? "पारिवारिक विवरण ऐच्छिक हो। दिएपछि सोही साइतका मिति व्यक्तिगत नियमले फेरि बन्छन्।" : "Family details are optional. When given, that muhurta's dates are rebuilt with the personal rules."}</p>

      <Card title={ne ? "पास्नी विवरण" : "Pasni details"} open={filled(values, birthKeys("pasni")) || values.pasniSex === "girl"} actions={actions}>
        <BirthFields prefix="pasni" lang={lang} title={ne ? "बालक" : "Child"} values={values} places={places} defaultDate={defaultDate} defaultTime={defaultTime} />
        <div className="lagan-birth-grid">
          <Field label={ne ? "लिङ्ग" : "Sex"}>
            <select name="pasniSex" defaultValue={values.pasniSex === "girl" ? "girl" : "boy"}>
              <option value="boy">{ne ? "छोरा" : "Boy"}</option>
              <option value="girl">{ne ? "छोरी" : "Girl"}</option>
            </select>
          </Field>
        </div>
      </Card>

      <Card title={ne ? "चूडाकर्म विवरण" : "Chudakarma details"} open={filled(values, [...birthKeys("chuda"), "chudaPregnant", "chudaPregMonth", "chudaEldest"])} actions={actions}>
        <BirthFields prefix="chuda" lang={lang} title={ne ? "बालक" : "Child"} values={values} places={places} defaultDate={defaultDate} defaultTime={defaultTime} />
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
      </Card>

      <Card title={ne ? "गृहप्रवेश विवरण" : "Griha Pravesh details"} open={filled(values, ["grihaDoor", "grihaHouse", ...birthKeys("owner")])} actions={actions}>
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
        <BirthFields prefix="owner" lang={lang} title={ne ? "घरधनी" : "Owner"} values={values} places={places} defaultDate={defaultDate} defaultTime={defaultTime} />
      </Card>

      <Card title={ne ? "व्रतबन्ध विवरण" : "Bratabandha details"} open={filled(values, birthKeys("brata"))} actions={actions}>
        <BirthFields prefix="brata" lang={lang} title={ne ? "बालक" : "Boy"} values={values} places={places} defaultDate={defaultDate} defaultTime={defaultTime} />
      </Card>

      <Card title={ne ? "विवाह विवरण" : "Bibaha details"} open={filled(values, [...birthKeys("bride"), ...birthKeys("groom"), "brideFirst", "groomFirst"])} actions={actions}>
        <BirthFields prefix="bride" lang={lang} title={ne ? "दुलही" : "Bride"} values={values} places={places} defaultDate={defaultDate} defaultTime={defaultTime} />
        <div className="lagan-toggle-row">
          <Toggle name="brideFirst" label={ne ? "दुलही जेठी सन्तान" : "Bride is the first-born"} checked={brideFirst} onChange={setBrideFirst} />
        </div>
        <BirthFields prefix="groom" lang={lang} title={ne ? "दुलहा" : "Groom"} values={values} places={places} defaultDate={defaultDate} defaultTime={defaultTime} />
        <div className="lagan-toggle-row">
          <Toggle name="groomFirst" label={ne ? "दुलहा जेठो सन्तान" : "Groom is the first-born"} checked={groomFirst} onChange={setGroomFirst} />
        </div>
      </Card>
    </form>
  );
}
