import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { ScrollProgress } from "@/components/layout/ScrollProgress";
import { CookieConsent } from "@/components/ui/CookieConsent";
import { SmoothScroll } from "@/components/providers/SmoothScroll";
import { WhatsAppButton } from "@/components/ui/WhatsAppButton";
import { getSettingsData } from "@/lib/db-helpers";

/**
 * Public site layout — wraps all public pages with nav, footer,
 * smooth scroll and scroll progress indicator.
 * Admin routes bypass SmoothScroll and Preloader.
 */
export default async function SiteLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const settings = await getSettingsData();
  const footerConfig = settings?.footer;

  return (
    <SmoothScroll>
      <ScrollProgress />
      <Navbar
        siteName={settings?.siteName || "MARK"}
        logoUrl={settings?.logoUrl || undefined}
        navItems={footerConfig?.navbarLinks}
        ctaText={footerConfig?.navbarCtaText}
        ctaHref={footerConfig?.navbarCtaHref}
      />
      <main className="flex-1">{children}</main>
      <Footer />
      <WhatsAppButton
        enabled={footerConfig?.whatsappEnabled}
        phoneNumber={footerConfig?.whatsappNumber}
        message={footerConfig?.whatsappMessage}
      />
      <CookieConsent />
    </SmoothScroll>
  );
}
