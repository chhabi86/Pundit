#!/usr/bin/env python3
"""Build a compact GeoNames city index for birth-place search.

Source: https://download.geonames.org/export/dump/ (CC-BY 4.0)
"""

import gzip
import json
import re
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
SRC = Path("/tmp/geonames")
OUT = ROOT / "data"
OUT.mkdir(exist_ok=True)

places_text = (ROOT / "src/lib/places.ts").read_text(encoding="utf-8")
place_rows = re.findall(
    r'"id": "([^"]+)".*?"country": "([^"]+)".*?"city": "([^"]+)"',
    places_text,
    flags=re.S,
)

country_iso = {}
for line in (SRC / "countryInfo.txt").read_text(encoding="utf-8").splitlines():
    if not line or line.startswith("#"):
        continue
    parts = line.split("\t")
    if len(parts) > 4:
        country_iso[parts[4]] = parts[0]

admin_names = {}
for line in (SRC / "admin1CodesASCII.txt").read_text(encoding="utf-8").splitlines():
    code, name = line.split("\t")[:2]
    admin_names[code] = name

def norm(value: str) -> str:
    return re.sub(r"[^a-z0-9]+", "", value.lower())

ADMIN_OVERRIDES = {
    "bt-chhukha": ("BT", "06"),
    "bt-lhuentse": ("BT", "11"),
    "bt-trashiyangtse": ("BT", "24"),
    "bt-trongsa": ("BT", "21"),
    "bt-wangdue": ("BT", "22"),
    "bd-barishal": ("BD", "85"),
    "bd-chattogram": ("BD", "84"),
    "pk-jk": ("PK", "06"),
    "my-ml": ("MY", "04"),
    "dk-82": ("DK", "18"),
    "dk-83": ("DK", "21"),
    "nz-mwt": ("NZ", "F3"),
}

place_admin = {}
for place_id, country, city in place_rows:
    iso = country_iso.get(country)
    if not iso:
        continue
    if place_id == "etna-oh":
        place_admin[place_id] = {"country": "US", "admin1": "OH"}
        continue
    if place_id in ADMIN_OVERRIDES:
        country_code, admin1 = ADMIN_OVERRIDES[place_id]
        place_admin[place_id] = {"country": country_code, "admin1": admin1}
        continue
    wanted = norm(city)
    match = None
    for code, name in admin_names.items():
        if not code.startswith(iso + "."):
            continue
        admin = code.split(".", 1)[1]
        label = norm(name)
        if label == wanted or label.startswith(wanted) or wanted.startswith(label):
            match = admin
            break
    if match:
        place_admin[place_id] = {"country": iso, "admin1": match}

city_ids = set()
cities = []
for line in (SRC / "cities1000.txt").read_text(encoding="utf-8").splitlines():
    parts = line.split("\t")
    if len(parts) < 18:
        continue
    geoname_id, name, ascii_name = parts[0], parts[1], parts[2]
    lat, lon = parts[4], parts[5]
    country, admin1 = parts[8], parts[10]
    population, timezone = parts[14] or "0", parts[17]
    if not timezone or not country or not admin1:
        continue
    city_ids.add(geoname_id)
    cities.append([geoname_id, name, ascii_name, lat, lon, country, admin1, timezone, population, "", ""])

by_id = {row[0]: row for row in cities}
preferred = {}
with (SRC / "alternateNamesV2.txt").open(encoding="utf-8") as handle:
    for line in handle:
        parts = line.rstrip("\n").split("\t")
        if len(parts) < 4:
            continue
        geoname_id, lang, alt = parts[1], parts[2], parts[3]
        if geoname_id not in by_id or lang not in {"ne", "hi"}:
            continue
        historic = len(parts) > 7 and parts[7] == "1"
        if historic or not alt:
            continue
        preferred_flag = len(parts) > 4 and parts[4] == "1"
        key = (geoname_id, lang)
        if key not in preferred or preferred_flag:
            preferred[key] = alt

for geoname_id, row in by_id.items():
    row[9] = preferred.get((geoname_id, "ne"), "")
    row[10] = preferred.get((geoname_id, "hi"), "")

index_path = OUT / "geonames-cities.tsv.gz"
with gzip.open(index_path, "wt", encoding="utf-8") as handle:
    for row in cities:
        handle.write("\t".join(row) + "\n")

(OUT / "place-admin.json").write_text(json.dumps(place_admin, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")

print("cities", len(cities))
print("mapped places", len(place_admin), "of", len(place_rows))
print("index bytes", index_path.stat().st_size)
for sample in ["np-bagmati", "bt-samdrupjongkhar", "us-oh", "etna-oh", "in-ka"]:
    print(sample, place_admin.get(sample))
missing = [place_id for place_id, _, _ in place_rows if place_id not in place_admin]
print("unmapped", len(missing))
print("unmapped sample", missing[:30])
