import Section from '@/components/ui/Section';
import type { Settings } from '@/lib/wp/types';

/** Displays only facts entered in SNC Settings; no reference-site counters or guesses. */
export default function FactStrip({ facts }: { facts: Settings['facts'] }) {
  if (facts.length === 0) return null;

  return (
    <Section size="band" tone="muted" labelledBy="facts-heading" className="border-b border-ink-200">
      <h2 id="facts-heading" className="sr-only">SNC at a glance</h2>
      <dl className="grid grid-cols-2 gap-6 lg:grid-cols-4 lg:gap-8">
        {facts.slice(0, 4).map((fact) => (
          <div key={fact.label} className="flex flex-col border-l-2 border-gold-500 pl-4">
            <dt className="order-2 mt-2 text-sm leading-6 text-ink-700">{fact.label}</dt>
            <dd className="order-1 font-serif text-2xl font-bold text-primary-950 md:text-3xl">{fact.value}</dd>
          </div>
        ))}
      </dl>
    </Section>
  );
}
