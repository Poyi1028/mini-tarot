'use client';

import { memo } from 'react';
import type { CSSProperties } from 'react';
import { motion } from 'framer-motion';
import { EASE } from '@/lib/motion';
import type { Card } from '@/lib/tarot-cards';
import CardBack from './CardBack';
import CardFront from './CardFront';

// 共用的 3D 翻牌核心 —— preserve-3d 旋轉容器 + 牌背／牌面雙層。
// SpreadScreen 與 HomeScreen 的每日運勢共用這一份翻轉機構；
// perspective 容器、點擊範圍與氛圍層由呼叫端各自處理。
type CardSize = CSSProperties['width'];

function CardFlip({
  card,
  reversed,
  flipped,
  w,
  h,
  radius,
}: {
  card: Card;
  reversed: boolean;
  flipped: boolean;
  w: CardSize;
  h: CardSize;
  radius?: CSSProperties['borderRadius'];
}) {
  const cardRadius = radius ?? (typeof w === 'number' ? w * 0.08 : 12);
  const face = {
    backfaceVisibility: 'hidden',
    WebkitBackfaceVisibility: 'hidden',
    borderRadius: cardRadius,
    overflow: 'hidden',
  } as const;
  return (
    <motion.div
      aria-hidden="true"
      className="relative h-full w-full"
      style={{ transformStyle: 'preserve-3d', borderRadius: cardRadius, willChange: 'transform' }}
      initial={false}
      animate={{ rotateY: flipped ? 180 : 0 }}
      transition={{ duration: 1.2, ease: EASE.reveal }}
    >
      <div className="absolute inset-0" style={face}>
        <CardBack w={w} h={h} radius={cardRadius} />
      </div>
      <div className="absolute inset-0" style={{ ...face, transform: 'rotateY(180deg)' }}>
        <CardFront card={card} w={w} h={h} radius={cardRadius} reversed={reversed} />
      </div>
    </motion.div>
  );
}

export default memo(CardFlip);
