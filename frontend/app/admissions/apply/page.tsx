import type { Metadata } from 'next';
import AdmissionForm from '@/components/forms/AdmissionForm';
import PageHero from '@/components/page/PageHero';
import Prose from '@/components/page/Prose';
import Section from '@/components/ui/Section';
import { getBreadcrumbs } from '@/config/navigation';
import { getPage, getProgrammes, getSettings } from '@/lib/wp/api';
import { renderWpHtml } from '@/lib/wp/html';

const PATH = '/admissions/apply';
const WP_PATH = 'admissions/apply';
const FALLBACK_TITLE = 'Admission Form';

export async function generateMetadata(): Promise<Metadata> {
  const [page, settings] = await Promise.all([getPage(WP_PATH), getSettings()]);
  const session = settings.session_label ? ` ${settings.session_label}` : '';
  return {
    title: page?.title ?? FALLBACK_TITLE,
    description:
      page?.excerpt ||
      `Admission inquiry${session} for ${settings.college_name || 'Shiv Narayan Choubisa College, Simalwara'}. Admissions are conducted offline at the college.`,
    alternates: { canonical: PATH },
  };
}

export default async function AdmissionApplyPage() {
  const [page, settings, programmes] = await Promise.all([getPage(WP_PATH), getSettings(), getProgrammes()]);
  const title = page?.title ?? FALLBACK_TITLE;
  const phone = settings.phone_admission || settings.phone_office;

  return (
    <>
      <PageHero
        title={title}
        subtitle={page?.subtitle || 'How to apply, the offline admission procedure, and the online inquiry form.'}
        breadcrumbs={getBreadcrumbs(PATH, title)}
        image={page?.hero_image}
      />

      <Section tone="muted">
        <div className="mx-auto max-w-3xl">
          {/* "How to apply" / offline procedure prose comes from the WordPress page — never invented here. */}
          {page?.content_html && <Prose className="mb-10">{renderWpHtml(page.content_html)}</Prose>}

          <AdmissionForm
            programmes={programmes.map((programme) => programme.short_name || programme.title)}
            phone={phone}
            sessionLabel={settings.session_label}
          />
        </div>
      </Section>
    </>
  );
}
