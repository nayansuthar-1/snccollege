'use client';

import { useEffect, useRef, useState } from 'react';

const VERIFIED_HINDI_NAME = 'शिवनारायण चौबीसा महाविद्यालय, सीमलवाड़ा';
// Kruti Dev 010 keyboard encoding, visually checked in both supplied 600/710 faces.
const KRUTI_HINDI_NAME = "f'koukjk;.k pkSchlk egkfo|ky;] lheyokM+k";

type LegacyHindiNameProps = {
  text: string;
  face: 'header' | 'footer';
  className: string;
};

/** Keep the CMS Unicode name readable until the matching legacy font has loaded. */
export default function LegacyHindiName({ text, face, className }: LegacyHindiNameProps) {
  const [fontReady, setFontReady] = useState(false);
  const legacyRef = useRef<HTMLSpanElement>(null);
  const legacy = text === VERIFIED_HINDI_NAME ? KRUTI_HINDI_NAME : null;
  const fontClass = face === 'header' ? 'font-hindi-header' : 'font-hindi-footer';

  useEffect(() => {
    if (!legacy || !legacyRef.current) return;
    let active = true;
    const style = getComputedStyle(legacyRef.current);
    void document.fonts.load(`${style.fontSize} ${style.fontFamily}`, legacy).then(
      (faces) => { if (active && faces.length > 0) setFontReady(true); },
      () => { /* The visible Unicode name remains in place. */ },
    );
    return () => { active = false; };
  }, [legacy, face]);

  if (!legacy) return <span lang="hi" className={className}>{text}</span>;

  return (
    <span lang="hi" className={className}>
      <span className="sr-only">{text}</span>
      <span ref={legacyRef} aria-hidden="true" className={`${fontClass} ${fontReady ? '' : 'hidden'}`}>{legacy}</span>
      {!fontReady && <span aria-hidden="true">{text}</span>}
    </span>
  );
}
