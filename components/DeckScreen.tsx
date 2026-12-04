'use client';

import { memo, useCallback, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import type { Variants } from 'framer-motion';
import { GOLD, MUTED, PARCHMENT } from '@/lib/constants';
import { EASE, TAP, SPRING_TAP } from '@/lib/motion';
import { DECK, DECK_GROUPS } from '@/lib/deck-groups';
import type { DeckCard, DeckGroupId } from '@/lib/deck-groups';
import Starfield from './Starfield';
import BackButton from './decor/BackButton';
import GroupMark from './decor/GroupMark';
import FramedCardImg from './decor/FramedCardImg';
import DeckCardDetail from './DeckCardDetail';
import CardDetailImmersive from './CardDetailImmersive';
import SwipeBack from './SwipeBack';

// Grid entrance — a parent that releases its thumbnails in a gentle stagger so
// the page assembles itself instead of snapping in all at once. Keyed by tab so
// it replays on each tab switch.
const GRID_CONTAINER: Variants = {
  hidden: {},
  show: { transition: { staggerChildren: 0.03, delayChildren: 0.03 } },
};
const GRID_ITEM: Variants = {
  hidden: { opacity: 0, y: 12 },
  show: { opacity: 1, y: 0, transition: { duration: 0.45, ease: EASE.out } },
};

// Text-underline tab strip (大牌 / 聖杯 / 錢幣 / 寶劍 / 權杖).
// Full-width 5-column strip with comfortable 44px touch height.
const DeckTabs = memo(function DeckTabs({
  tab,
  onSelect,
}: {
  tab: DeckGroupId;
  onSelect: (id: DeckGroupId) => void;
}) {
  return (
    <div
      role="tablist"
      aria-label="牌庫分類"
      className="grid w-full grid-cols-5 border-b border-gold/15 px-2"
    >
      {DECK_GROUPS.map((grp) => {
        const on = tab === grp.id;
        return (
          <motion.button
            key={grp.id}
            type="button"
            role="tab"
            id={`deck-tab-${grp.id}`}
            aria-selected={on}
            aria-controls="deck-card-panel"
            onClick={() => onSelect(grp.id)}
            whileTap={TAP}
            transition={SPRING_TAP}
            className="flex min-h-[44px] flex-col items-center justify-center gap-1.5 border-none bg-transparent px-1 py-1.5"
          >
            <span className="flex items-center gap-1">
              <GroupMark grp={grp} size={13} color={on ? GOLD : MUTED} />
              <span
                className="whitespace-nowrap"
                style={{
                  fontFamily: 'var(--font-serif)',
                  fontWeight: 300,
                  fontSize: 13,
                  letterSpacing: 1,
                  color: on ? PARCHMENT : MUTED,
                }}
              >
                {grp.cn}
              </span>
            </span>
            <span
              className="transition-[width] duration-300"
              style={{
                width: on ? 16 : 0,
                height: 1.5,
                background: GOLD,
                boxShadow: on ? `0 0 4px ${GOLD}` : 'none',
              }}
            />
          </motion.button>
        );
      })}
    </div>
  );
});

// Framed card thumbnail.
const DeckThumb = memo(function DeckThumb({
  card,
  onSelect,
}: {
  card: DeckCard;
  onSelect: (card: DeckCard) => void;
}) {
  return (
    <motion.div variants={GRID_ITEM} className="flex flex-col items-center gap-2">
      <motion.button
        type="button"
        aria-label={`查看${card.cn}牌義`}
        onClick={() => onSelect(card)}
        whileTap={TAP}
        transition={SPRING_TAP}
        className="block w-full border-none bg-transparent p-0"
      >
        <FramedCardImg
          src={card.img}
          alt={`${card.cn} ${card.en}`}
          radius={5}
          ringWidth={2}
          boxShadow="0 3px 10px rgba(0,0,0,0.45)"
          lazy
        />
      </motion.button>
      <div className="w-full text-center leading-[1.3]">
        <div
          className="truncate"
          style={{ fontFamily: 'var(--font-serif)', fontWeight: 300, fontSize: 12, letterSpacing: 0.8, color: PARCHMENT }}
        >
          {card.cn}
        </div>
      </div>
    </motion.div>
  );
});

export default function DeckScreen({ onBack }: { onBack: () => void }) {
  const [tab, setTab] = useState<DeckGroupId>('major');
  const [detail, setDetail] = useState<DeckCard | null>(null);
  const [immersive, setImmersive] = useState<{ card: DeckCard; reversed: boolean } | null>(null);
  const scrollRef = useRef<HTMLDivElement>(null);
  const cards = DECK[tab];

  const selectTab = useCallback((id: DeckGroupId) => {
    scrollRef.current?.scrollTo({ top: 0 });
    setTab(id);
  }, []);

  const selectCard = useCallback((card: DeckCard) => setDetail(card), []);

  return (
    <SwipeBack onBack={() => { if (!detail) onBack(); }}>
      <div className="absolute inset-0 overflow-hidden">
        <div
          className="absolute inset-0 flex flex-col"
          aria-hidden={detail ? true : undefined}
          inert={detail ? true : undefined}
        >
          <Starfield density={26} seed={9} />

          {/* Top header + full-width tabs */}
          <header
            className="relative z-10 shrink-0 bg-ink/75 backdrop-blur-md"
            style={{ paddingTop: 'calc(var(--safe-top) + 6px)' }}
          >
            <div className="flex items-center justify-between px-2.5 pb-1">
              <BackButton onClick={onBack} inline />
              <h1 className="pl-[6px] font-serif text-[16px] font-light tracking-[6px] text-gold-soft">
                牌庫
              </h1>
              <span className="flex min-w-11 items-center justify-end pr-2 font-display text-[11px] tracking-[1.5px] text-muted">
                {cards.length}
              </span>
            </div>
            <DeckTabs tab={tab} onSelect={selectTab} />
          </header>

          {/* Scroll body */}
          <div
            ref={scrollRef}
            id="deck-card-panel"
            role="tabpanel"
            aria-labelledby={`deck-tab-${tab}`}
            className="relative z-[2] min-h-0 flex-1 overflow-y-auto"
            style={{ paddingBottom: 'calc(var(--safe-bottom) + 36px)' }}
          >
            <motion.div
              key={`grid-${tab}`}
              className="grid grid-cols-3 gap-x-[clamp(10px,3.6vw,18px)] gap-y-[20px] px-[clamp(14px,5vw,24px)] pt-5"
              variants={GRID_CONTAINER}
              initial="hidden"
              animate="show"
            >
              {cards.map((card) => (
                <DeckThumb key={card.num} card={card} onSelect={selectCard} />
              ))}
            </motion.div>
          </div>

          {/* Bottom fade */}
          <div
            className="pointer-events-none absolute bottom-0 left-0 right-0 z-[5] h-10"
            style={{ background: 'linear-gradient(to top, rgba(11,10,18,0.9), transparent)' }}
          />
        </div>

        <AnimatePresence>
          {detail && (
            <DeckCardDetail
              key={`detail-${detail.num}`}
              card={detail}
              obscured={Boolean(immersive)}
              onBack={() => setDetail(null)}
              onOpenImmersive={(reversed) => setImmersive({ card: detail, reversed })}
            />
          )}
          {immersive && (
            <CardDetailImmersive
              key={`immersive-${immersive.card.num}`}
              card={immersive.card}
              reversed={immersive.reversed}
              onClose={() => setImmersive(null)}
            />
          )}
        </AnimatePresence>
      </div>
    </SwipeBack>
  );
}
