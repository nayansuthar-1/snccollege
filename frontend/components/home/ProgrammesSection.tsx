import ProgrammeCard from '@/components/cards/ProgrammeCard';
import Section, { type SectionTone } from '@/components/ui/Section';
import SectionHeader from '@/components/ui/SectionHeader';
import type { ProgrammeSummary } from '@/lib/wp/types';

export default function ProgrammesSection({ programmes, tone }: { programmes: ProgrammeSummary[]; tone: SectionTone }) {
  return (
    <Section tone={tone} labelledBy="programmes-heading">
      <SectionHeader
        id="programmes-heading"
        eyebrow="Academics"
        title="Programmes offered"
        description="Choose the programme that matches your interests and goals."
      />
      <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:gap-8">
        {programmes.map((p) => (
          <ProgrammeCard key={p.id} programme={p} />
        ))}
      </div>
    </Section>
  );
}
