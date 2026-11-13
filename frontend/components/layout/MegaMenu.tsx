import Link from 'next/link';
import { ArrowUpRight } from 'lucide-react';
import { cn } from '@/lib/cn';
import type { NavItem } from '@/config/navigation';

type MegaMenuProps = {
  item: NavItem;
  id: string;
  open: boolean;
  alignRight: boolean;
  currentPath: string;
  onNavigate: () => void;
};

/**
 * Dropdown panel: a single column of links under the nav band.
 *
 * Restyled from the §5.6 mega menu (wide panel + photograph) to the plain list the owner asked
 * for. The §5.6 interaction contract is unchanged — hover and keyboard open, Escape closes,
 * `aria-current` marks the open page — only the presentation is simpler.
 */
export default function MegaMenu({ item, id, open, alignRight, currentPath, onNavigate }: MegaMenuProps) {
  const groups = item.groups ?? [];
  return (
    <div
      id={id}
      hidden={!open}
      className={cn(
        'absolute top-full z-50 w-[340px] overflow-hidden rounded-b-xl border-t-4 border-gold-500 bg-white py-2 shadow-xl',
        alignRight ? 'right-0' : 'left-0',
      )}
    >
      {groups.map((group, gi) => (
        <div key={group.heading ?? gi}>
          {group.heading && (
            <p className="px-5 pb-1 pt-3 text-xs font-bold uppercase tracking-[0.14em] text-ink-500">{group.heading}</p>
          )}
          <ul>
            {group.links.map((link) => {
              const active = link.href === currentPath;
              return (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    onClick={onNavigate}
                    aria-current={active ? 'page' : undefined}
                    {...(link.external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
                    className={cn(
                      'flex items-start gap-2 px-5 py-2.5 text-sm leading-6 transition-colors duration-200',
                      active
                        ? 'bg-primary-50 font-semibold text-primary-800'
                        : 'text-primary-900 hover:bg-primary-50 hover:text-primary-800',
                    )}
                  >
                    <span className="min-w-0">{link.label}</span>
                    {link.external && (
                      <>
                        <ArrowUpRight aria-hidden="true" size={14} strokeWidth={2} className="mt-1 shrink-0 text-primary-800" />
                        <span className="sr-only">(opens in new tab)</span>
                      </>
                    )}
                  </Link>
                </li>
              );
            })}
          </ul>
        </div>
      ))}
    </div>
  );
}
