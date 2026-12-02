import Link from 'next/link';
import { BookOpen, CalendarDays, FileCheck2, GraduationCap, Landmark, ShieldCheck } from 'lucide-react';
import Section from '@/components/ui/Section';

const services = [
  { label: 'Admissions', href: '/admissions', icon: GraduationCap },
  { label: 'Student Corner', href: '/students', icon: BookOpen },
  { label: 'Examinations', href: '/academics/examinations', icon: CalendarDays },
  { label: 'Disclosures', href: '/about/mandatory-disclosures', icon: FileCheck2 },
  { label: 'IQAC', href: '/iqac', icon: ShieldCheck },
  { label: 'Managing Trust', href: '/about/pragati-sansthan', icon: Landmark },
] as const;

/** Six direct service cards, matching the reference homepage's gateway grid. */
export default function ServiceGateway() {
  return (
    <Section size="band" tone="white" labelledBy="services-heading" className="border-b border-ink-200">
      <h2 id="services-heading" className="sr-only">Quick access</h2>
      <div className="grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-6">
        {services.map(({ label, href, icon: Icon }) => (
          <Link key={href} href={href} className="flex min-h-24 flex-col items-center justify-center gap-3 rounded-xl border border-ink-200 bg-ink-50 p-4 text-center text-sm font-semibold text-primary-900 shadow-sm transition-[box-shadow,transform] duration-200 hover:-translate-y-0.5 hover:shadow-md">
            <span className="grid size-12 place-items-center rounded-md bg-primary-100 text-primary-800"><Icon aria-hidden="true" size={24} strokeWidth={1.75} /></span>
            {label}
          </Link>
        ))}
      </div>
    </Section>
  );
}
