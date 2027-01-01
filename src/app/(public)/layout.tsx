import { ApprovalBanner } from "@/components/ApprovalBanner";
import { ChatDock } from "@/components/ChatDock";
import { Footer } from "@/components/Footer";
import { Header } from "@/components/Header";
import { NativeBridge } from "@/components/NativeBridge";
import { PremiumPrintGuard } from "@/components/PremiumPrintGuard";
import { PremiumPrintSignature } from "@/components/PremiumPrintSignature";
import { getLang } from "@/lib/lang";
import { t } from "@/lib/i18n";
import { getPlace } from "@/lib/place";
import { headers } from "next/headers";
import { isNativeAppUserAgent } from "@/lib/native-app";
import { getPremiumViewer } from "@/lib/premium";
import { showPremiumPrintSignature } from "@/lib/premium-signature";
import { getProfile } from "@/lib/profile";
import { ensureRecentDays } from "@/lib/rashifal";

export const dynamic = "force-dynamic";

export default async function PublicLayout({ children }: { children: React.ReactNode }) {
  const lang = await getLang();
  const place = await getPlace();
  await ensureRecentDays().catch(() => undefined);
  const profile = await getProfile();
  const premium = await getPremiumViewer().catch(() => ({
    gating: false,
    features: [],
    unlocked: false,
    premier: false,
    expiresAt: null,
  }));
  const signedPrint = showPremiumPrintSignature(premium);
  const hidePremium = isNativeAppUserAgent((await headers()).get("user-agent"));

  return (
    <div lang={lang} className={lang === "ne" ? "lang-ne" : lang === "hi" ? "lang-hi" : undefined}>
      <a className="skip-link" href="#content">
        {t(lang, "skip")}
      </a>
      <Header
        lang={lang}
        language={t(lang, "language")}
        english={t(lang, "english")}
        nepali={t(lang, "nepali")}
        hindi="हिन्दी"
        placeId={place.id}
        placeLabel={t(lang, "placeLabel")}
        timeZoneLabel={lang === "hi" ? "समय क्षेत्र" : lang === "ne" ? "समय क्षेत्र" : "Time zone"}
        accountLabel={lang === "hi" ? "खाता" : lang === "ne" ? "खाता" : "Account"}
        hidePremium={hidePremium}
      />
      <NativeBridge lang={lang} />
      <main id="content">{children}</main>
      {premium.gating ? (
        <PremiumPrintGuard
          lang={lang}
          gating={premium.gating}
          features={premium.features}
          unlocked={premium.unlocked}
          signedPrint={signedPrint}
        />
      ) : null}
      <PremiumPrintSignature lang={lang} show={signedPrint} />
      <ApprovalBanner lang={lang} placement="footer" />
      <Footer
        lang={lang}
        profile={profile}
        disclaimer={t(lang, "disclaimer")}
        rights={t(lang, "footerRights")}
        adminLink={t(lang, "adminLink")}
        contact={t(lang, "navContact")}
        hidePremium={hidePremium}
      />
      <ChatDock lang={lang} />
    </div>
  );
}
