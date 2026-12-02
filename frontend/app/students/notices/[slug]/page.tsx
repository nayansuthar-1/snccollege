import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import Prose from '@/components/page/Prose';
import SectionPageLayout from '@/components/page/SectionPageLayout';
import { getNotice, getPaths } from '@/lib/wp/api';
import { formatDate } from '@/lib/format';
import { renderWpHtml } from '@/lib/wp/html';

export const dynamicParams = true;

type PageProps = { params: Promise<{ slug: string }> };

export async function generateStaticParams() {
  const { notices } = await getPaths();
  return (notices ?? []).map((slug) => ({ slug }));
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const notice = await getNotice(slug);
  if (!notice) return {};
  return {
    title: notice.title,
    alternates: { canonical: `/students/notices/${slug}` },
  };
}

export default async function NoticePage({ params }: PageProps) {
  const { slug } = await params;
  const notice = await getNotice(slug);
  if (!notice) notFound();

  return (
    <SectionPageLayout
      title={notice.title}
      subtitle={`${notice.type?.name ?? 'Notice'} · ${formatDate(notice.date, 'long')}`}
      path={`/students/notices/${slug}`}
    >
      <article>
        <Prose>{renderWpHtml(notice.content_html)}</Prose>
      </article>
    </SectionPageLayout>
  );
}
