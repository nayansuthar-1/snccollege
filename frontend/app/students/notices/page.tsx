import type { Metadata } from 'next';
import DocumentList from '@/components/documents/DocumentList';
import type { DocumentItem } from '@/components/documents/DocumentRow';
import NoticeSearch from '@/components/notices/NoticeSearch';
import Prose from '@/components/page/Prose';
import SectionPageLayout from '@/components/page/SectionPageLayout';
import Pagination from '@/components/ui/Pagination';
import TabLinks from '@/components/ui/TabLinks';
import { siteConfig } from '@/config/site';
import { getNotices, getPage } from '@/lib/wp/api';
import { renderWpHtml } from '@/lib/wp/html';
import { pageParam, param, type SearchParams } from '@/lib/search-params';
import type { Notice } from '@/lib/wp/types';

const PATH = '/students/notices';
const WP_PATH = 'students/notices';
const FALLBACK_TITLE = 'News Update';

export async function generateMetadata(): Promise<Metadata> {
  const page = await getPage(WP_PATH);
  const title = page?.title && page.title !== 'Notices' ? page.title : FALLBACK_TITLE;
  return {
    title,
    description: page?.excerpt && !page.excerpt.includes('Notices and') ? page.excerpt : 'News updates and circulars published by Shiv Narayan Choubisa College, Simalwara.',
    alternates: { canonical: PATH },
  };
}

export default async function NoticesPage({ searchParams }: { searchParams: SearchParams }) {
  const sp = await searchParams;
  const type = param(sp, 'type');
  const page = pageParam(sp);
  const q = param(sp, 'q');

  const [wpPage, data] = await Promise.all([
    getPage(WP_PATH),
    getNotices({ type, page, perPage: siteConfig.pageSize, q }),
  ]);

  const toItem = (notice: Notice): DocumentItem => ({
    id: notice.id,
    title: notice.title,
    date: notice.date,
    important: notice.important,
    meta: [{ label: 'Type', value: notice.type?.name ?? '—' }],
    file: notice.file,
    url: notice.url,
    readHref: `/students/notices/${notice.slug}`,
  });

  const buildTabHref = (typeSlug?: string) => {
    const params = new URLSearchParams();
    if (typeSlug) params.set('type', typeSlug);
    if (q) params.set('q', q);
    const qs = params.toString();
    return qs ? `${PATH}?${qs}` : PATH;
  };

  const tabs = [
    { label: 'All', href: buildTabHref(), active: type === '' },
    ...data.types.map((t) => ({ label: t.name, href: buildTabHref(t.slug), active: type === t.slug })),
  ];
  const activeType = data.types.find((t) => t.slug === type);

  const buildPageBaseHref = () => {
    const params = new URLSearchParams();
    if (type) params.set('type', type);
    if (q) params.set('q', q);
    const qs = params.toString();
    return qs ? `${PATH}?${qs}` : PATH;
  };

  const caption = q
    ? `Search results for "${q}"${activeType ? ` in ${activeType.name}` : ''}`
    : activeType
      ? `${activeType.name} news updates`
      : 'All news updates';

  const emptyTitle = q
    ? `No news updates found matching "${q}"`
    : activeType
      ? `No ${activeType.name.toLowerCase()} news updates yet`
      : 'No news updates published yet';

  const emptyDescription = q
    ? 'Try checking for typos or searching for a different keyword.'
    : 'News updates appear here as soon as the college publishes them.';

  const displayTitle = wpPage?.title && wpPage.title !== 'Notices' ? wpPage.title : FALLBACK_TITLE;
  const displaySubtitle = wpPage?.subtitle && !wpPage.subtitle.includes('notices')
    ? wpPage.subtitle
    : 'Latest news updates and circulars from the college.';

  return (
    <SectionPageLayout
      title={displayTitle}
      subtitle={displaySubtitle}
      path={PATH}
      heroImage={wpPage?.hero_image}
    >
      {wpPage?.content_html && <Prose className="mb-10">{renderWpHtml(wpPage.content_html)}</Prose>}

      <div className="mb-6 flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        {data.types.length > 1 ? (
          <div className="min-w-0 flex-1">
            <TabLinks items={tabs} label="Filter news updates by type" />
          </div>
        ) : (
          <div />
        )}
        <div className="shrink-0">
          <NoticeSearch selectedQuery={q} className="w-full sm:w-72" />
        </div>
      </div>

      <DocumentList
        items={data.items.map(toItem)}
        metaColumns={['Type']}
        caption={caption}
        actionHeading="Read"
        emptyTitle={emptyTitle}
        emptyDescription={emptyDescription}
      />

      <Pagination page={data.page} totalPages={data.total_pages} baseHref={buildPageBaseHref()} />
    </SectionPageLayout>
  );
}

