import { ArrowRight, FileText, ShieldCheck } from 'lucide-react';
import Link from 'next/link';
import Section from '@/components/ui/Section';

/** Reference site's final quality portal, with SNC's actual document routes. */
export default function QualityHub() {
  return (
    <Section tone="dark" labelledBy="quality-heading">
      <div className="mx-auto max-w-3xl text-center">
        <p className="mb-3 text-xs font-bold uppercase tracking-[0.16em] text-gold-400">Institutional documents</p>
        <h2 id="quality-heading" className="font-serif text-[1.75rem] font-bold leading-snug text-white md:text-4xl md:leading-tight">IQAC and public disclosures</h2>
        <p className="mx-auto mt-4 max-w-prose text-base leading-7 text-white/80">Find quality assurance information, committee records and documents published by the college.</p>
        <div className="mt-8 grid gap-3 text-left sm:grid-cols-3">
          {[
            { label: 'IQAC', href: '/iqac', icon: ShieldCheck },
            { label: 'Reports', href: '/iqac/reports', icon: FileText },
            { label: 'Disclosures', href: '/about/mandatory-disclosures', icon: ArrowRight },
          ].map(({ label, href, icon: Icon }) => (
            <Link key={href} href={href} className="flex min-h-12 items-center justify-between gap-3 rounded-md border border-white/30 px-5 py-3 text-sm font-semibold text-white transition-colors duration-200 hover:bg-white/10">
              <span className="flex items-center gap-3"><Icon aria-hidden="true" size={20} strokeWidth={1.75} />{label}</span><ArrowRight aria-hidden="true" size={16} />
            </Link>
          ))}
        </div>
      </div>
    </Section>
  );
}
