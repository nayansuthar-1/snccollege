import Button from '@/components/ui/Button';
import Container from '@/components/ui/Container';
import { telHref, whatsappHref } from '@/lib/contact';
import type { Settings } from '@/lib/wp/types';
import BrandMark from './BrandMark';
import MobileNav from './MobileNav';

/**
 * Brand row (design system §5.5, restructured): emblem + names on the left, affiliation badge,
 * Apply call to action and the mobile menu button on the right.
 *
 * The main navigation now lives in its own band below (`MainNavBar`), so this row is sticky only
 * below `xl` — where that band is hidden and this row carries the menu button. From `xl` up the
 * brand row scrolls away and the nav band stays pinned instead.
 */
export default function SiteHeader({ settings }: { settings: Settings }) {
  const applyHref = settings.apply_url || '/admissions/apply';
  const applyLabel = settings.session_label ? `Apply Online ${settings.session_label}` : 'Apply Now';
  // "Govind Guru Tribal University (GGTU), Banswara" → "GGTU". No parenthetical, no badge.
  const acronym = settings.affiliation.match(/\(([A-Za-z.&]{2,12})\)/)?.[1];

  return (
    <header className="sticky top-0 z-50 border-b border-ink-200 bg-white/95 shadow-sm backdrop-blur supports-[backdrop-filter]:bg-white/90 xl:static xl:shadow-none">
      <Container className="flex h-16 items-center justify-between gap-3 sm:gap-4 lg:h-20">
        <BrandMark logo={settings.logo} hindiName={settings.hindi_name} affiliation={settings.affiliation} />

        <div className="flex shrink-0 items-center gap-3">
          {acronym && (
            <p className="hidden rounded-md border border-ink-200 px-3 py-1.5 text-center leading-tight lg:block">
              <span className="block text-sm font-bold text-primary-900">{acronym}</span>
              <span className="block text-[10px] font-semibold uppercase tracking-wider text-ink-500">Affiliated</span>
            </p>
          )}
          <Button href={applyHref} variant="accent" className="hidden sm:inline-flex">
            {applyLabel}
          </Button>
          <MobileNav
            logo={settings.logo}
            applyHref={applyHref}
            phoneHref={telHref(settings.phone_admission || settings.phone_office)}
            whatsappHref={whatsappHref(settings.whatsapp)}
          />
        </div>
      </Container>
    </header>
  );
}
