import type { Metadata } from "next";
import Link from "next/link";
import { AdminLogin } from "@/components/admin/AdminLogin";
import { Logo } from "@/components/Logo";
import { getAdminAccess } from "@/lib/admin-auth";
import { SITE_NAME } from "@/lib/site";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: { absolute: "Admin – MandavPanchang" },
  robots: { index: false, follow: false },
};

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const access = await getAdminAccess();
  if (!access.ok) {
    if (access.reason === "key") return <AdminLogin />;
    return (
      <main className="shell py-16">
        <div className="card max-w-xl p-6">
          <h1 className="font-serif text-3xl text-indigo">{SITE_NAME} admin</h1>
          <p className="mt-3 leading-7">
            Admin access is limited to the owner. Open this page while signed in to the hosting platform.
          </p>
        </div>
      </main>
    );
  }

  const links = [
    ["/admin", "Overview"],
    ["/admin/questions", "Questions"],
    ["/admin/contact", "Contact"],
    ["/admin/appointments", "Appointments"],
    ["/admin/jyotish", "Jyotish"],
    ["/admin/pandits", "Pandits"],
    ["/admin/pandit-bookings", "Pandit bookings"],
    ["/admin/temples", "Temples"],
    ["/admin/registrations", "Registrations"],
    ["/admin/premium", "Premium"],
    ["/admin/providers", "Providers"],
    ["/admin/rashifal", "Rashifal"],
    ["/admin/content", "Site content"],
    ["/admin/settings", "Settings"],
  ] as const;

  return (
    <div>
      <header className="border-b border-line bg-card">
        <div className="shell flex flex-wrap items-center justify-between gap-3 py-4">
          <Link href="/admin" className="no-underline">
            <span className="inline-flex items-center gap-2">
              <Logo compact />
              <span className="text-sm text-muted">Admin</span>
            </span>
          </Link>
          <nav className="flex flex-wrap gap-3 text-sm" aria-label="Admin">
            {links.map(([href, label]) => (
              <Link key={href} href={href} className="text-indigo no-underline hover:text-gold">
                {label}
              </Link>
            ))}
            <Link href="/" className="text-gold no-underline">
              View site
            </Link>
          </nav>
        </div>
      </header>
      {access.simulated ? (
        <p className="bg-[#efe6d6] px-4 py-2 text-center text-sm text-muted">
          Local preview is using a simulated signed-in viewer, not a verified owner session.
        </p>
      ) : null}
      <main className="shell py-8">{children}</main>
    </div>
  );
}
