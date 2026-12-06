import type { Metadata } from 'next';
import { Merriweather, Plus_Jakarta_Sans } from 'next/font/google';
import localFont from 'next/font/local';
import MainNavBar from '@/components/layout/MainNavBar';
import MobileActionBar from '@/components/layout/MobileActionBar';
import NoticeTicker from '@/components/layout/NoticeTicker';
import SiteFooter from '@/components/layout/SiteFooter';
import SiteHeader from '@/components/layout/SiteHeader';
import SkipLink from '@/components/layout/SkipLink';
import WhatsAppButton from '@/components/layout/WhatsAppButton';
import { siteConfig } from '@/config/site';
import { telHref, whatsappHref } from '@/lib/contact';
import { getNotices, getSettings } from '@/lib/wp/api';
import './globals.css';

const albertus = localFont({
  src: '../public/fonts/albr85w.ttf',
  variable: '--font-college',
  display: 'swap',
});

const krutiDev600 = localFont({
  src: '../public/fonts/kruti-dev-600.ttf',
  variable: '--font-kruti-600',
  weight: '700',
  display: 'swap',
});

const krutiDev710 = localFont({
  src: '../public/fonts/kruti-dev-710.ttf',
  variable: '--font-kruti-710',
  weight: '400',
  display: 'swap',
});

const merriweather = Merriweather({
  subsets: ['latin'],
  // 700 only: nothing uses font-black, and design system §3.2 bans 900 outside an optional
  // hero title. Loading it cost ~48 KB on every page and delayed the text LCP.
  weight: ['700'],
  display: 'swap',
  variable: '--font-merriweather',
});

const jakarta = Plus_Jakarta_Sans({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  display: 'swap',
  variable: '--font-jakarta',
});

const DEFAULT_DESCRIPTION =
  'Official website of Shiv Narayan Choubisa College (SNC College), Simalwara, Dungarpur, Rajasthan. Affiliated to Govind Guru Tribal University, Banswara.';

/**
 * Site-wide defaults. The Open Graph block here is what gives every route a share image:
 * a page that sets its own `openGraph` replaces this one, and those pages already fall back
 * to `default_og_image` themselves.
 */
export async function generateMetadata(): Promise<Metadata> {
  const settings = await getSettings();
  const image = settings.default_og_image;

  return {
    metadataBase: new URL(siteConfig.url),
    title: {
      default: 'Shiv Narayan Choubisa College, Simalwara | SNC College',
      template: `%s | ${siteConfig.titleSuffix}`,
    },
    description: DEFAULT_DESCRIPTION,
    openGraph: {
      type: 'website',
      locale: 'en_IN',
      siteName: settings.college_name || 'Shiv Narayan Choubisa College, Simalwara',
      images: image ? [{ url: image.url, width: image.width, height: image.height }] : undefined,
    },
  };
}

export default async function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  // From WordPress; if unreachable, empty values simply hide their UI (no fallback facts).
  const [settings, notices] = await Promise.all([getSettings(), getNotices({ perPage: 8 })]);
  const applyHref = settings.apply_url || '/admissions/apply';
  const phoneHref = telHref(settings.phone_admission || settings.phone_office);
  const waHref = whatsappHref(settings.whatsapp);

  return (
    <html lang="en" suppressHydrationWarning className={`${merriweather.variable} ${jakarta.variable} ${albertus.variable} ${krutiDev600.variable} ${krutiDev710.variable}`}>
      <body suppressHydrationWarning className="min-h-dvh bg-white pb-16 font-sans text-ink-700 lg:pb-0">
        <SkipLink />
        <NoticeTicker notices={notices.items} />
        <SiteHeader settings={settings} />
        <MainNavBar />
        <main id="main">{children}</main>
        <SiteFooter settings={settings} />
        <MobileActionBar phoneHref={phoneHref} whatsappHref={waHref} applyHref={applyHref} />
        <WhatsAppButton href={waHref} />
      </body>
    </html>
  );
}
