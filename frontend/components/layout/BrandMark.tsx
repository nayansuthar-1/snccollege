import Image from 'next/image';
import Link from 'next/link';
import { logoSrc } from '@/config/site';
import type { Img } from '@/lib/wp/types';
import LegacyHindiName from './LegacyHindiName';

type BrandMarkProps = {
  logo?: Img | null;
  /** Hindi college name from WordPress. Omitted from the markup when WordPress has none. */
  hindiName?: string;
  /** Affiliating university from WordPress, rendered as "Affiliated to …". */
  affiliation?: string;
};

/**
 * Emblem + college name (design system §5.5), stacked as Hindi name → English name →
 * affiliation line. The whole block links to the homepage.
 * The English name is a brand label; the Hindi name and affiliation are CMS facts and are
 * only shown when WordPress supplies them.
 */
export default function BrandMark({ logo, hindiName, affiliation }: BrandMarkProps) {
  const emblem = logoSrc(logo);
  return (
    <Link href="/" className="flex min-w-0 items-center gap-3" aria-label="Shiv Narayan Choubisa College, home">
      <Image
        src={emblem.src}
        alt=""
        width={emblem.width}
        height={emblem.height}
        priority
        sizes="56px"
        className="size-10 shrink-0 object-contain sm:size-12 lg:size-14"
      />
      <span className="min-w-0">
        {hindiName && (
          <LegacyHindiName text={hindiName} face="header" className="hidden text-lg leading-tight text-primary-800 sm:block lg:text-xl 2xl:text-[22px]" />
        )}
        <span className="block font-college text-[12.5px] font-bold uppercase leading-tight tracking-wide text-primary-800 sm:whitespace-nowrap sm:text-base lg:text-lg 2xl:text-xl">
          SHIV NARAYAN CHOUBISA COLLEGE
        </span>
        {affiliation && (
          <span className="mt-0.5 hidden truncate text-[11px] leading-tight text-ink-500 md:block lg:text-xs">
            Simalwara, Dungarpur · Affiliated to {affiliation}
          </span>
        )}
      </span>
    </Link>
  );
}
