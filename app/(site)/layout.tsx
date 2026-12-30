import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { ScrollProgress } from "@/components/layout/ScrollProgress";
import { CookieConsent } from "@/components/ui/CookieConsent";
import { SmoothScroll } from "@/components/providers/SmoothScroll";


/**
 * Public site layout — wraps all public pages with nav, footer,
 * smooth scroll, preloader, and scroll progress indicator.
 * Admin routes bypass SmoothScroll and Preloader.
 */


export default function SiteLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <SmoothScroll>

      <ScrollProgress />
      <Navbar />
      <main className="flex-1 min-h-[60vh]">{children}</main>
      <Footer />
      <CookieConsent />
    </SmoothScroll>
  );
}
