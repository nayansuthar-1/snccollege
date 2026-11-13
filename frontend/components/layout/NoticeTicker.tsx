import Link from 'next/link';
import { Bell } from 'lucide-react';
import type { Notice } from '@/lib/wp/types';

/**
 * Scrolling notice bar above the header.
 *
 * DELIBERATE DEVIATION from design system §5.4 ("no ticker") and §9 (marquee is a banned
 * pattern), requested by the owner — see docs/PROGRESS.md. Accessibility is preserved:
 * the animation pauses on hover/focus, stops entirely under prefers-reduced-motion, the
 * duplicated track is hidden from assistive tech, and every notice is a real focusable link.
 *
 * Titles come from WordPress. With no notices the row renders nothing — never filler text.
 */
export default function NoticeTicker({ notices }: { notices: Notice[] }) {
  const items = notices.slice(0, 8);
  if (items.length === 0) return null;

  const row = (duplicate: boolean) => (
    <ul aria-hidden={duplicate || undefined} className="flex shrink-0 items-center gap-x-10 pr-10">
      {items.map((notice) => (
        <li key={`${duplicate ? 'dup-' : ''}${notice.id}`} className="flex items-center gap-x-10">
          <span aria-hidden="true" className="size-1.5 shrink-0 rotate-45 bg-gold-400" />
          <Link
            href={notice.url || `/students/notices#notice-${notice.id}`}
            tabIndex={duplicate ? -1 : undefined}
            className="text-xs font-medium text-white/90 transition-colors duration-200 hover:text-gold-400 focus-visible:text-gold-400"
          >
            {notice.title}
          </Link>
        </li>
      ))}
    </ul>
  );

  return (
    <section aria-label="Latest notices" className="border-b border-primary-800 bg-primary-900">
      <div className="flex items-stretch">
        <p className="z-10 flex shrink-0 items-center gap-1.5 bg-gold-500 px-3 py-2 text-[11px] font-bold uppercase tracking-wider text-primary-950 sm:px-4">
          <Bell aria-hidden="true" size={13} strokeWidth={2.5} />
          Notice
        </p>
        <div className="snc-ticker relative min-w-0 flex-1 overflow-hidden">
          <div className="snc-ticker-track flex w-max items-center py-2 pl-6">
            {row(false)}
            {row(true)}
          </div>
        </div>
      </div>
    </section>
  );
}
