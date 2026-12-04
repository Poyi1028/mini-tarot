'use client';

import { memo } from 'react';
import type { CSSProperties } from 'react';
import { gold } from '@/lib/constants';

type CardSize = CSSProperties['width'];

// A shared, physical-deck-style card back. The source artwork is a simplified
// sun-and-moon redraw while the wrapper owns sizing and glow.
function CardBack({
  w = 84,
  h = 148,
  radius,
  glow = false,
}: {
  w?: CardSize;
  h?: CardSize;
  radius?: CSSProperties['borderRadius'];
  glow?: boolean;
}) {
  const numericWidth = typeof w === 'number' ? w : 84;
  const cardRadius = radius ?? numericWidth * 0.09;

  return (
    <div
      style={{
        width: w,
        height: h,
        borderRadius: cardRadius,
        position: 'relative',
        overflow: 'hidden',
        background: '#0a1019',
        border: `1px solid ${gold(0.78)}`,
        boxShadow: glow
          ? `0 0 ${numericWidth * 0.4}px ${gold(0.6)}, 0 0 ${numericWidth * 0.18}px ${gold(0.4)}, inset 0 0 0 ${Math.max(2, numericWidth * 0.04)}px ${gold(0.2)}`
          : `0 2px 8px rgba(0,0,0,0.55), 0 8px 24px rgba(0,0,0,0.45)`,
      }}
    >
      <img
        src="/card-back-simple.webp"
        alt=""
        aria-hidden="true"
        draggable={false}
        decoding="async"
        width={552}
        height={970}
        style={{
          display: 'block',
          width: '100%',
          height: '100%',
          objectFit: 'cover',
        }}
      />
    </div>
  );
}

// Props are primitive and constant per card, so memo lets the card backs skip
// reconciliation when the shuffle re-targets card positions every frame.
export default memo(CardBack);
