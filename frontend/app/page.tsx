import type { Metadata } from 'next';
import AdmissionsPromo from '@/components/home/AdmissionsPromo';
import FactStrip from '@/components/home/FactStrip';
import HomeGatewayHero from '@/components/home/HomeGatewayHero';
import LeadershipSection from '@/components/home/LeadershipSection';
import ProgrammesSection from '@/components/home/ProgrammesSection';
import QualityHub from '@/components/home/QualityHub';
import ServiceGateway from '@/components/home/ServiceGateway';
import { siteConfig } from '@/config/site';
import { getHome, getSettings } from '@/lib/wp/api';
import type { Settings } from '@/lib/wp/types';

export async function generateMetadata(): Promise<Metadata> {
  const settings = await getSettings();
  return {
    title: { absolute: 'Shiv Narayan Choubisa College, Simalwara | SNC College' },
    description: settings.short_about || undefined,
    alternates: { canonical: '/' },
    openGraph: {
      title: 'Shiv Narayan Choubisa College, Simalwara',
      description: settings.short_about || undefined,
      url: '/',
      type: 'website',
      images: settings.default_og_image ? [{ url: settings.default_og_image.url }] : undefined,
    },
  };
}

function collegeJsonLd(settings: Settings) {
  const sameAs = [settings.facebook, settings.instagram, settings.youtube].filter(Boolean);
  const data = {
    '@context': 'https://schema.org',
    '@type': 'CollegeOrUniversity',
    name: settings.college_name || 'Shiv Narayan Choubisa College, Simalwara',
    url: siteConfig.url,
    logo: settings.logo?.url ?? new URL(siteConfig.logo.src, siteConfig.url).toString(),
    ...(settings.address ? { address: settings.address } : {}),
    ...(settings.phone_admission || settings.phone_office ? { telephone: settings.phone_admission || settings.phone_office } : {}),
    ...(settings.email ? { email: settings.email } : {}),
    ...(sameAs.length ? { sameAs } : {}),
  };
  return JSON.stringify(data).replace(/</g, '\\u003c');
}

/** Homepage layout follows the owner-supplied Gurukepeeth reference, using SNC data. */
export default async function HomePage() {
  const [settings, home] = await Promise.all([getSettings(), getHome()]);
  const hasFacts = settings.facts.length > 0;
  const hasProgrammes = home.programmes.length > 0;
  const programmeTone = hasFacts ? 'white' : 'muted';
  const leadershipTone = hasProgrammes ? (hasFacts ? 'muted' : 'white') : (hasFacts ? 'white' : 'muted');

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: collegeJsonLd(settings) }} />
      <HomeGatewayHero settings={settings} notices={home.notices} />
      <AdmissionsPromo settings={settings} />
      <ServiceGateway />
      <FactStrip facts={settings.facts} />
      {hasProgrammes && <ProgrammesSection programmes={home.programmes} tone={programmeTone} />}
      {home.leaders.length > 0 && <LeadershipSection leaders={home.leaders} tone={leadershipTone} />}
      <QualityHub />
    </>
  );
}
