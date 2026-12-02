import { GraduationCap } from 'lucide-react';
import Button from '@/components/ui/Button';
import Section from '@/components/ui/Section';
import type { Settings } from '@/lib/wp/types';

/** Admission status band in the same position as the reference site's announcement. */
export default function AdmissionsPromo({ settings }: { settings: Settings }) {
  if (!settings.admission_open) return null;

  return (
    <Section size="band" tone="muted" labelledBy="admissions-promo-heading" className="border-b border-ink-200">
      <div className="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex items-start gap-4">
          <span className="grid size-12 shrink-0 place-items-center rounded-md bg-primary-100 text-primary-800"><GraduationCap aria-hidden="true" size={24} strokeWidth={1.75} /></span>
          <div>
            <h2 id="admissions-promo-heading" className="font-sans text-lg font-bold text-ink-900 md:text-xl">Admissions {settings.session_label || ''}</h2>
            <p className="mt-1 text-sm leading-6 text-ink-700">Visit the college for the admission process and required documents.</p>
          </div>
        </div>
        <div className="flex flex-wrap gap-3">
          <Button href="/admissions" variant="outline">Admission guidelines</Button>
          <Button href="/admissions/merit-lists" variant="outline">Merit lists</Button>
        </div>
      </div>
    </Section>
  );
}
