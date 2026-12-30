import { sql } from "@/lib/db";
import type { PublicListing } from "@/lib/directory-listings";
import { labelFor, RITUAL_OPTIONS, SERVICE_OPTIONS } from "@/lib/directory-options";
import { pageDigits } from "@/lib/sample-images";
import type { Lang } from "@/lib/site";

type PriceRow = {
  item_kind: string;
  item_key: string;
  price: string;
  currency: string;
  note: string;
  samagri_price: string;
  samagri_currency: string;
};

export async function RitualCharges({
  listing,
  lang,
  showSamagri,
  owner = false,
}: {
  listing: PublicListing;
  lang: Lang;
  showSamagri: boolean;
  owner?: boolean;
}) {
  const hi = lang === "hi";
  const ne = lang === "ne";
  const tx = (english: string, nepali: string, hindi: string) => (hi ? hindi : ne ? nepali : english);
  const prices = await sql<PriceRow>(
    "select item_kind, item_key, price, currency, note, samagri_price, samagri_currency from provider_ritual_prices where listing_id = $1",
    [listing.id],
  ).catch(() => []);
  const priceFor = (kind: string, key: string) => prices.find((row) => row.item_kind === kind && row.item_key === key);

  const items = [
    ...listing.rituals.split(",").filter(Boolean).map((key) => ({
      kind: "ritual",
      key,
      label: labelFor(RITUAL_OPTIONS, key, lang),
    })),
    ...(listing.rituals_other ? [{ kind: "ritual", key: "other", label: listing.rituals_other }] : []),
    ...listing.services.split(",").filter(Boolean).map((key) => ({
      kind: "service",
      key,
      label: labelFor(SERVICE_OPTIONS, key, lang),
    })),
    ...(listing.services_other ? [{ kind: "service", key: "other", label: listing.services_other }] : []),
  ];
  if (items.length === 0 && !owner) return null;

  const open = tx("As you wish", "इच्छानुसार", "इच्छानुसार");
  const money = (amount: string, currency: string) => (amount ? `${pageDigits(amount, lang)} ${currency || "USD"}` : open);

  return (
    <section className="card ritual-charges p-5">
      <h2 className="font-serif text-3xl text-indigo">{tx("Rituals & dakshina", "कर्म र दक्षिणा", "कर्म और दक्षिणा")}</h2>
      {owner ? <p className="owner-inline-edit">{tx("Edit", "सम्पादन", "संपादित करें")}</p> : null}
      <div className={`ritual-charge-head ${showSamagri ? "has-samagri" : ""}`}>
        <span>{tx("Ritual", "कर्म", "कर्म")}</span>
        <span>{tx("Dakshina", "दक्षिणा", "दक्षिणा")}</span>
        {showSamagri ? <span>{tx("Samagri", "सामग्री", "सामग्री")}</span> : null}
      </div>
      <ul className="mt-3 grid gap-3">
        {items.map((item) => {
          const saved = priceFor(item.kind, item.key);
          return (
            <li key={`${item.kind}-${item.key}`} className={`ritual-charge-row ${showSamagri ? "has-samagri" : ""}`}>
              <div>
                <p className="font-semibold text-indigo">{item.label}</p>
                {saved?.note ? <p className="text-sm text-muted">{saved.note}</p> : null}
              </div>
              <p className="ritual-charge-price"><span className="ritual-charge-label">{tx("Dakshina", "दक्षिणा", "दक्षिणा")}</span>{money(saved?.price ?? "", saved?.currency ?? "USD")}</p>
              {showSamagri ? <p className="ritual-charge-price"><span className="ritual-charge-label">{tx("Samagri", "सामग्री", "सामग्री")}</span>{money(saved?.samagri_price ?? "", saved?.samagri_currency ?? "USD")}</p> : null}
            </li>
          );
        })}
      </ul>
    </section>
  );
}
