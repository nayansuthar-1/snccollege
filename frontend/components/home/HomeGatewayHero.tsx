import Image from 'next/image';
import Button from '@/components/ui/Button';
import Container from '@/components/ui/Container';
import type { Notice, Settings } from '@/lib/wp/types';
import NoticeBoard from './NoticeBoard';

/** The reference homepage's split welcome and notice area, populated only from SNC data. */
export default function HomeGatewayHero({ settings, notices }: { settings: Settings; notices: Notice[] }) {
  const image = settings.about_image ?? settings.cta_image;
  const name = settings.college_name || 'Shiv Narayan Choubisa College, Simalwara';

  return (
    <section aria-labelledby="home-heading" className="relative isolate overflow-hidden border-b-4 border-gold-500 bg-primary-950 text-white">
      {image && (
        <>
          <Image src={image.url} alt="" fill priority sizes="100vw" className="-z-20 object-cover" />
          <div aria-hidden="true" className="absolute inset-0 -z-10 bg-primary-950/80" />
        </>
      )}
      <Container className="grid items-center gap-10 py-16 md:py-24 lg:grid-cols-12 lg:gap-12">
        <div className="min-w-0 lg:col-span-7">
          {settings.session_label && settings.admission_open && (
            <p className="mb-4 inline-flex rounded-md border border-gold-400 px-3 py-2 text-xs font-bold uppercase tracking-[0.16em] text-gold-400">
              Admissions {settings.session_label}
            </p>
          )}
          <h1 id="home-heading" className="max-w-2xl font-serif text-3xl font-bold leading-tight text-white md:text-5xl md:leading-[1.15]">{name}</h1>
          {settings.short_about && <p className="mt-5 max-w-prose text-base leading-7 text-white/80 md:text-lg">{settings.short_about}</p>}
          <div className="mt-8 flex flex-wrap gap-3">
            <Button href="/admissions/apply" variant="outline-light" size="lg">Admission enquiry</Button>
            <Button href="/academics/programmes" variant="outline-light" size="lg">Explore programmes</Button>
          </div>
          {settings.affiliation && <p className="mt-8 border-t border-white/20 pt-5 text-sm text-white/75">{settings.affiliation}</p>}
        </div>
        <div className="min-w-0 lg:col-span-5">
          <NoticeBoard notices={notices.slice(0, 5)} />
        </div>
      </Container>
    </section>
  );
}
