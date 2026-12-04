'use client';

import { useId, useState } from 'react';
import { motion } from 'framer-motion';
import { GOLD, GOLD_BRIGHT, GOLD_DIM, MUTED, PARCHMENT, gold } from '@/lib/constants';
import { EASE, DUR, SPRING_TAP, TAP } from '@/lib/motion';
import { useDialogFocus } from '@/hooks/useDialogFocus';
import { getCardInterpretation } from '@/lib/tarot-cards';
import type { DeckCard } from '@/lib/deck-groups';
import Starfield from './Starfield';
import BackButton from './decor/BackButton';
import FramedCardImg from './decor/FramedCardImg';
import SuitGlyph from './SuitGlyph';
import SwipeBack from './SwipeBack';

// Deck-library reading view — distinct from the spread's full-bleed
// CardDetailImmersive. The card sits in the upper-middle as a framed portrait,
// and the page scrolls down through its upright / reversed meanings and the
// historical story. Quiet, study-like, not immersive.

function SectionHeading({ label, accent }: { label: string; accent: string }) {
  return (
    <div className="flex items-center justify-center gap-3">
      <span className="h-px w-6" style={{ background: `linear-gradient(to right, transparent, ${accent})` }} />
      <span className="font-serif text-[15px] tracking-[7px]" style={{ color: accent, paddingLeft: 7 }}>
        {label}
      </span>
      <span className="h-px w-6" style={{ background: `linear-gradient(to left, transparent, ${accent})` }} />
    </div>
  );
}

function MeaningBlock({
  keywords,
  meaning,
}: {
  keywords: string[];
  meaning: string;
}) {
  return (
    <div className="mt-4 w-full">
      <div
        className="text-center font-serif text-[14px] tracking-[3px]"
        style={{ color: GOLD_BRIGHT, paddingLeft: 3 }}
      >
        {keywords.join(' · ')}
      </div>
      <p
        className="mx-auto mt-2.5 max-w-[22rem] font-serif text-[14px] font-light leading-[1.95] tracking-[0.5px]"
        style={{
          color: 'rgba(236,230,216,0.92)',
          textAlign: 'justify',
          textAlignLast: 'left',
        }}
      >
        {meaning}
      </p>
    </div>
  );
}

export default function DeckCardDetail({
  card,
  obscured = false,
  onBack,
  onOpenImmersive,
}: {
  card: DeckCard;
  obscured?: boolean;
  onBack: () => void;
  onOpenImmersive: (reversed: boolean) => void;
}) {
  const [reversed, setReversed] = useState(false);
  const { keywords, meaning } = getCardInterpretation(card, reversed);
  const titleId = useId();
  const dialogRef = useDialogFocus<HTMLDivElement>(onBack);

  return (
    <SwipeBack onBack={() => { if (!obscured) onBack(); }}>
      <motion.div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        aria-hidden={obscured ? true : undefined}
        inert={obscured ? true : undefined}
        tabIndex={-1}
        className="absolute inset-0 z-[100] overflow-y-auto overflow-x-hidden overscroll-contain"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        transition={{ duration: DUR.base, ease: EASE.out }}
        style={{
          background:
            'radial-gradient(ellipse 96% 56% at 50% 0%, #18161f 0%, #0e0d15 52%, #09080d 100%)',
        }}
      >
        <Starfield density={20} seed={card.num + 5} bg="transparent" />

        {/* Sticky top bar — stays reachable while scrolling the meaning & story */}
        <div
          className="sticky top-0 z-20 flex items-center justify-between px-3 pb-2"
          style={{
            paddingTop: 'calc(var(--safe-top) + 8px)',
            background:
              'linear-gradient(180deg, rgba(14,13,21,0.9) 0%, rgba(14,13,21,0.55) 70%, transparent 100%)',
          }}
        >
          <BackButton onClick={onBack} inline />

          <motion.button
            type="button"
            aria-label={`切換為${reversed ? '正位' : '逆位'}`}
            aria-pressed={reversed}
            onClick={() => setReversed((value) => !value)}
            whileTap={TAP}
            transition={SPRING_TAP}
            className="flex h-9 items-center rounded-full border border-gold/30 bg-ink/70 p-0.5 font-serif text-[11px] tracking-[1.5px] backdrop-blur-md"
            style={{ boxShadow: `0 4px 18px rgba(0,0,0,0.28), inset 0 0 0 1px ${gold(0.06)}` }}
          >
            <span
              className="flex h-8 min-w-[46px] items-center justify-center rounded-full pl-[1.5px] transition-[color,background-color,box-shadow] duration-300"
              style={{
                color: reversed ? GOLD_DIM : PARCHMENT,
                background: reversed ? 'transparent' : gold(0.16),
                boxShadow: reversed ? 'none' : `inset 0 0 0 1px ${gold(0.22)}`,
              }}
            >
              正 位
            </span>
            <span
              className="flex h-8 min-w-[46px] items-center justify-center rounded-full pl-[1.5px] transition-[color,background-color,box-shadow] duration-300"
              style={{
                color: reversed ? PARCHMENT : GOLD_DIM,
                background: reversed ? gold(0.16) : 'transparent',
                boxShadow: reversed ? `inset 0 0 0 1px ${gold(0.22)}` : 'none',
              }}
            >
              逆 位
            </span>
          </motion.button>
        </div>

        <div
          className="relative z-[2] flex flex-col items-center px-6 pt-3"
          style={{ paddingBottom: 'calc(var(--safe-bottom) + 32px)' }}
        >
          {/* Card portrait — responsive width so title & keywords peek above the fold */}
          <motion.button
            type="button"
            aria-label={`開啟${card.cn}${reversed ? '逆位' : '正位'}沉浸式牌卡詳情`}
            onClick={() => onOpenImmersive(reversed)}
            whileTap={TAP}
            className="relative w-[clamp(162px,46vw,210px)]"
            initial={{ opacity: 0, y: 16, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ duration: DUR.slow, ease: EASE.reveal }}
          >
            <motion.div
              animate={{ rotate: reversed ? 180 : 0 }}
              transition={{ duration: DUR.base, ease: EASE.inOut }}
            >
              <FramedCardImg
                src={card.img}
                alt={`${card.cn} ${card.en} ${reversed ? '逆位' : '正位'}`}
                radius={7}
                borderWidth={1}
                ringWidth={2}
                ringAlpha={0.36}
                boxShadow={`0 14px 34px rgba(0,0,0,0.58), 0 0 0 1px ${gold(0.2)}, 0 0 22px ${gold(0.14)}`}
                fadeMs={600}
              />
            </motion.div>
          </motion.button>

          <span
            className="mt-2.5 pl-[2px] font-serif text-[10px] tracking-[2px]"
            style={{ color: MUTED }}
          >
            輕觸牌面檢視全螢幕
          </span>

          {/* Name + mark */}
          <motion.div
            className="mt-3 flex w-full flex-col items-center text-center"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: DUR.base, delay: 0.16, ease: EASE.out }}
          >
            {card.arcana === 'minor' && (
              <div className="mb-1.5 flex h-5 items-center justify-center" style={{ color: GOLD }}>
                <SuitGlyph suit={card.suit} size={18} />
              </div>
            )}
            <div
              id={titleId}
              className="font-serif text-[clamp(24px,7vw,28px)] font-light tracking-[7px]"
              style={{ color: PARCHMENT, paddingLeft: 7 }}
            >
              {card.cn}
            </div>
            <div
              className="mt-1 italic"
              style={{
                fontFamily: 'var(--font-cormorant)',
                fontSize: 17,
                letterSpacing: 2,
                color: GOLD_BRIGHT,
                paddingLeft: 2,
              }}
            >
              {card.en}
            </div>
            <div
              className="mt-3 h-px w-28"
              style={{
                background: `linear-gradient(to right, transparent, ${gold(0.65)}, transparent)`,
              }}
            />
          </motion.div>

          {/* Meaning block */}
          <MeaningBlock keywords={keywords} meaning={meaning} />

          {/* Card story */}
          <div className="mt-7 w-full">
            <SectionHeading label="牌 面 故 事" accent={GOLD} />
            <p
              className="mx-auto mt-2.5 max-w-[22rem] font-serif text-[14px] font-light leading-[1.95] tracking-[0.5px]"
              style={{
                color: 'rgba(236,230,216,0.92)',
                textAlign: 'justify',
                textAlignLast: 'left',
              }}
            >
              {card.story}
            </p>
          </div>

          <motion.button
            type="button"
            onClick={onBack}
            whileTap={TAP}
            transition={SPRING_TAP}
            className="mt-6 inline-flex min-h-11 items-center justify-center px-6 pl-[calc(1.5rem+5px)] font-serif text-[12px] tracking-[5px]"
            style={{ color: GOLD_DIM }}
          >
            ◦ 返 回 牌 庫 ◦
          </motion.button>
        </div>
      </motion.div>
    </SwipeBack>
  );
}
