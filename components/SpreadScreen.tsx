'use client';

import { useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence, useReducedMotion } from 'framer-motion';
import { GOLD, MUTED, gold } from '@/lib/constants';
import { EASE, DUR } from '@/lib/motion';
import { TAROT_CARDS } from '@/lib/tarot-cards';
import type { Card } from '@/lib/tarot-cards';
import CardFlip from './CardFlip';
import SuitGlyph from './SuitGlyph';
import CardDetailImmersive from './CardDetailImmersive';
import Starfield from './Starfield';
import TextAction from './decor/TextAction';

interface Position {
  key: string;
  cn: string;
}

// 一次抽牌的結果：牌本身 + 是否逆位
interface DrawnCard {
  card: Card;
  reversed: boolean;
}

const POSITIONS: readonly Position[] = [
  { key: 'past', cn: '過 去' },
  { key: 'present', cn: '現 在' },
  { key: 'future', cn: '未 來' },
];

// Keep exact 300×527 aspect ratio while adapting to narrow/short phones so the
// three-card triangle never clips at the edges or overlaps labels.
function computeSpreadMetrics(containerW: number) {
  const cardW = Math.round(Math.max(100, Math.min(124, containerW * 0.285)));
  const cardH = Math.round((cardW * 527) / 300);
  const maxSideX = Math.floor(containerW / 2 - cardW / 2 - 20);
  const sideX = Math.min(130, Math.max(Math.round(cardW * 0.72), maxSideX));
  const topY = -(Math.round(cardH / 2) + 26);
  const bottomY = Math.round(cardH / 2) + 34;
  const stageH = cardH * 2 + 158;
  return {
    cardW,
    cardH,
    xs: [0, -sideX, sideX] as const,
    ys: [topY, bottomY, bottomY] as const,
    stageH,
  };
}

function FlipCard({
  card,
  reversed,
  flipped,
  isNext,
  interactive,
  position,
  cardW,
  cardH,
  onFlip,
}: {
  card: Card;
  reversed: boolean;
  flipped: boolean;
  isNext: boolean;
  interactive: boolean;
  position: Position;
  cardW: number;
  cardH: number;
  onFlip: () => void;
}) {
  const reduceMotion = useReducedMotion();
  const orientation = reversed ? '逆位' : '正位';

  return (
    <div className="relative">
      <button
        type="button"
        onClick={onFlip}
        disabled={!interactive}
        aria-label={
          flipped
            ? `查看${position.cn.replaceAll(' ', '')}：${card.cn}${orientation}牌義`
            : `揭開${position.cn.replaceAll(' ', '')}牌`
        }
        className="relative block border-0 bg-transparent p-0 disabled:cursor-default"
        style={{
          width: cardW,
          height: cardH,
          perspective: 1200,
          cursor: interactive ? 'pointer' : 'default',
          borderRadius: cardW * 0.08,
        }}
      >
        {/* Base aura */}
        <div
          className="pointer-events-none absolute -inset-1 rounded-xl"
          style={{ boxShadow: `0 0 12px ${gold(0.1)}` }}
        />
        {/* Gentle pulse on ONLY the next card to flip */}
        <motion.div
          className="pointer-events-none absolute -inset-2 rounded-xl"
          style={{ boxShadow: `0 0 16px ${gold(0.2)}, inset 0 0 0 1px ${gold(0.22)}` }}
          initial={false}
          animate={{ opacity: !flipped && isNext ? (reduceMotion ? 0.62 : [0.35, 0.7, 0.35]) : 0 }}
          transition={
            !reduceMotion && !flipped && isNext
              ? { duration: 3.6, repeat: Infinity, ease: 'easeInOut' }
              : { duration: reduceMotion ? 0 : 0.7, ease: EASE.out }
          }
        />
        {/* Steady hero glow once revealed */}
        <div
          className="pointer-events-none absolute -inset-1.5 rounded-xl transition-opacity duration-1000"
          style={{
            opacity: flipped ? 1 : 0,
            boxShadow: `0 0 22px ${gold(0.24)}, 0 0 42px ${gold(0.1)}`,
          }}
        />

        <CardFlip card={card} reversed={reversed} flipped={flipped} w={cardW} h={cardH} />
      </button>
    </div>
  );
}

function ReadingPanel({ onRestart }: { onRestart: () => void }) {
  return (
    <div className="pt-1">
      <div className="mx-auto h-6 w-px bg-gradient-to-b from-transparent via-gold-soft/30 to-gold-soft/60" />
      <div className="mb-1 mt-4 flex justify-center">
        <TextAction eyebrow="↺" label="回到首頁" onClick={onRestart} ariaLabel="回到首頁" />
      </div>
    </div>
  );
}

export default function SpreadScreen({ question, onRestart }: { question: string; onRestart: () => void }) {
  const [drawn] = useState<DrawnCard[]>(() => {
    const pool = [...TAROT_CARDS];
    for (let i = pool.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [pool[i], pool[j]] = [pool[j], pool[i]];
    }
    return pool.slice(0, 3).map((card) => ({ card, reversed: Math.random() < 0.5 }));
  });

  const [phase, setPhase] = useState<'merging' | 'spread'>('merging');
  const [flipped, setFlipped] = useState<boolean[]>([false, false, false]);
  const [showReading, setShowReading] = useState(false);
  const [detail, setDetail] = useState<number | null>(null);
  const [spreadReady, setSpreadReady] = useState(false);
  const [metrics, setMetrics] = useState(() => computeSpreadMetrics(390));
  const stageRef = useRef<HTMLDivElement>(null);
  const reduceMotion = useReducedMotion();

  useEffect(() => {
    const el = stageRef.current;
    if (!el) return;

    const update = () => {
      if (el.clientWidth > 0) setMetrics(computeSpreadMetrics(el.clientWidth));
    };

    update();
    if (typeof ResizeObserver === 'undefined') return;
    const ro = new ResizeObserver(update);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  useEffect(() => {
    const t = setTimeout(() => setPhase('spread'), reduceMotion ? 0 : 1400);
    return () => clearTimeout(t);
  }, [reduceMotion]);

  useEffect(() => {
    if (phase !== 'spread') return;
    const settleDuration = reduceMotion ? 0 : 1300 + (POSITIONS.length - 1) * 220;
    const t = setTimeout(() => setSpreadReady(true), settleDuration);
    return () => clearTimeout(t);
  }, [phase, reduceMotion]);

  function flipCard(i: number) {
    setFlipped((prev) => {
      if (prev[i]) return prev;
      const next = [...prev];
      next[i] = true;
      return next;
    });
  }

  const allFlipped = flipped.every(Boolean);
  const nextIndex = flipped.findIndex((f) => !f);

  useEffect(() => {
    if (!allFlipped) return;
    const t = setTimeout(() => setShowReading(true), reduceMotion ? 0 : 1000);
    return () => clearTimeout(t);
  }, [allFlipped, reduceMotion]);

  const { cardW, cardH, xs, ys, stageH } = metrics;

  return (
    <div className="absolute inset-0">
      <Starfield density={20} seed={13} />

      <div
        className="absolute inset-0 overflow-y-auto overflow-x-hidden"
        aria-hidden={detail !== null ? true : undefined}
        inert={detail !== null ? true : undefined}
      >
        <div
          className="relative z-[2] flex min-h-full flex-col px-5 sm:px-6"
          style={{
            paddingTop: 'calc(var(--safe-top) + 18px)',
            paddingBottom: 'calc(var(--safe-bottom) + 20px)',
          }}
        >
          {/* The question, quietly restated above the spread */}
          <motion.div
            className="text-center"
            animate={{ opacity: phase === 'merging' ? 0.35 : 0.9 }}
            transition={{ duration: DUR.slow, delay: 0.4, ease: EASE.out }}
          >
            <div className="max-h-[72px] overflow-hidden px-3 font-serif text-[14px] leading-[1.75] tracking-[1.5px] text-parchment [display:-webkit-box] [-webkit-box-orient:vertical] [-webkit-line-clamp:3]">
              「{question}」
            </div>
          </motion.div>

          {/* Triangle spread */}
          <div
            ref={stageRef}
            className="relative -mx-5 mt-3 w-[calc(100%+2.5rem)] flex-shrink-0 sm:-mx-6 sm:w-[calc(100%+3rem)]"
            style={{ height: stageH }}
          >
            {/* Fixed position labels — pinned to each slot */}
            {POSITIONS.map((p, i) => (
              <div
                key={p.key}
                className="pointer-events-none absolute left-1/2 top-1/2 z-[6] whitespace-nowrap text-center transition-opacity duration-[800ms]"
                style={{
                  transform: `translate(calc(-50% + ${xs[i]}px), calc(-50% + ${ys[i] - cardH / 2 - 20}px))`,
                  opacity: phase === 'spread' ? 1 : 0,
                }}
              >
                <div
                  className="pl-[5px] font-serif text-[11px] font-light tracking-[5px] transition-colors duration-[600ms]"
                  style={{ color: flipped[i] ? GOLD : MUTED }}
                >
                  {p.cn}
                </div>
              </div>
            ))}

            {drawn.map(({ card, reversed }, i) => {
              const isMerging = phase === 'merging';
              return (
                <motion.div
                  key={card.num}
                  className="absolute left-1/2 top-1/2"
                  style={{
                    zIndex: 10 + i,
                    marginLeft: -cardW / 2,
                    marginTop: -cardH / 2,
                  }}
                  initial={false}
                  animate={{
                    x: isMerging ? 0 : xs[i],
                    y: isMerging ? 60 : ys[i],
                    rotate: isMerging ? (i - 1) * 4 : 0,
                    scale: isMerging ? 0.82 : 1,
                  }}
                  transition={{
                    duration: reduceMotion ? 0 : 1.3,
                    ease: EASE.reveal,
                    delay: reduceMotion || isMerging ? 0 : i * 0.22,
                  }}
                >
                  <FlipCard
                    card={card}
                    reversed={reversed}
                    flipped={flipped[i]}
                    isNext={spreadReady && i === nextIndex}
                    interactive={spreadReady}
                    position={POSITIONS[i]}
                    cardW={cardW}
                    cardH={cardH}
                    onFlip={() => (flipped[i] ? setDetail(i) : flipCard(i))}
                  />
                </motion.div>
              );
            })}

            {/* Card names — surface beneath each card once flipped */}
            {drawn.map(({ card: c, reversed }, i) => {
              if (!flipped[i]) return null;
              return (
                <div
                  key={`name-${c.num}`}
                  className="pointer-events-none absolute left-1/2 top-1/2 z-[15] flex animate-fade-in flex-col items-center text-center"
                  style={{
                    maxWidth: cardW + 28,
                    transform: `translate(calc(-50% + ${xs[i]}px), calc(-50% + ${
                      ys[i] + cardH / 2 + 30
                    }px))`,
                  }}
                >
                  <div className="mb-1 flex h-4 items-center justify-center gap-1.5 text-gold-soft">
                    {c.arcana === 'minor' ? (
                      <SuitGlyph suit={c.suit} size={14} />
                    ) : (
                      <span className="font-display text-[13px] leading-none tracking-[1px]">{c.roman}</span>
                    )}
                    {reversed && (
                      <span className="font-serif text-[10px] leading-none tracking-[1px] text-muted">
                        逆位
                      </span>
                    )}
                  </div>
                  <div className="whitespace-nowrap pl-[3px] font-serif text-[14px] font-light leading-none tracking-[3px] text-parchment sm:text-[15px]">
                    {c.cn}
                  </div>
                  <div
                    className="mt-1 w-full truncate italic"
                    style={{ fontFamily: 'var(--font-cormorant)', fontSize: 11, letterSpacing: 0.8, color: MUTED }}
                  >
                    {c.en}
                  </div>
                </div>
              );
            })}
          </div>

          {/* Flip / inspect hint */}
          <div className="mt-2 min-h-[34px] text-center text-xs leading-[1.9] tracking-[3.5px] text-muted">
            {spreadReady && !allFlipped && (
              <>
                逐一輕觸卡牌
                <br />
                讓訊息向你揭示
              </>
            )}
            {allFlipped && (
              <span className="pl-[3.5px] text-[11px] text-gold-soft/75">
                輕觸任一張牌查看完整牌義
              </span>
            )}
          </div>

          {/* Reading / return home */}
          {showReading && (
            <motion.div
              className="mt-auto pb-1 pt-5"
              initial={{ opacity: 0, y: reduceMotion ? 0 : 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: reduceMotion ? 0 : DUR.slow, ease: EASE.out }}
            >
              <ReadingPanel onRestart={onRestart} />
            </motion.div>
          )}
        </div>
      </div>

      <AnimatePresence>
        {detail !== null && (
          <CardDetailImmersive
            card={drawn[detail].card}
            reversed={drawn[detail].reversed}
            pos={{ cn: POSITIONS[detail].cn }}
            onClose={() => setDetail(null)}
          />
        )}
      </AnimatePresence>
    </div>
  );
}
