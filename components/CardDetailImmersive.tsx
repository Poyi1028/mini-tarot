'use client';

import { useId, useRef } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { GOLD, GOLD_BRIGHT, MUTED, PARCHMENT, gold } from '@/lib/constants';
import { EASE, DUR } from '@/lib/motion';
import { useDialogFocus } from '@/hooks/useDialogFocus';
import { getCardInterpretation, type Card } from '@/lib/tarot-cards';
import BackButton from './decor/BackButton';
import OrnDivider from './decor/OrnDivider';

const TAP_MOVE_THRESHOLD = 8;
const TAP_SCROLL_THRESHOLD = 2;

type PointerStart = {
  id: number;
  x: number;
  y: number;
  scrollTop: number;
};

// 沉浸式牌義頁：完整牌面固定在首屏，牌名與牌義由下緣的透明閱讀層浮現。
// 點擊畫面任意處或返回按鈕關閉；捲動手勢不會誤關閉。Spread、Daily 與 Deck 共用此元件。
export default function CardDetailImmersive({
  card,
  reversed = false,
  pos,
  onClose,
}: {
  card: Card;
  reversed?: boolean;
  pos?: { cn: string };
  onClose: () => void;
}) {
  const ts = '0 2px 14px rgba(5,4,10,0.92)';
  const { keywords, meaning } = getCardInterpretation(card, reversed);
  const titleId = useId();
  const descriptionId = useId();
  const scrollerRef = useDialogFocus<HTMLDivElement>(onClose);
  const pointerStartRef = useRef<PointerStart | null>(null);
  const reduceMotion = useReducedMotion();

  return (
    <motion.div
      ref={scrollerRef}
      role="dialog"
      aria-modal="true"
      aria-labelledby={titleId}
      aria-describedby={descriptionId}
      tabIndex={-1}
      className="absolute inset-0 z-[110] overflow-x-hidden overflow-y-auto overscroll-contain"
      onPointerDown={(event) => {
        if (!event.isPrimary) return;

        pointerStartRef.current = {
          id: event.pointerId,
          x: event.clientX,
          y: event.clientY,
          scrollTop: event.currentTarget.scrollTop,
        };
      }}
      onPointerUp={(event) => {
        const start = pointerStartRef.current;
        pointerStartRef.current = null;

        if (!event.isPrimary || !start || start.id !== event.pointerId) return;

        const moved = Math.max(
          Math.abs(event.clientX - start.x),
          Math.abs(event.clientY - start.y),
        );
        const scrolled = Math.abs(event.currentTarget.scrollTop - start.scrollTop);

        if (moved <= TAP_MOVE_THRESHOLD && scrolled <= TAP_SCROLL_THRESHOLD) onClose();
      }}
      onPointerCancel={() => {
        pointerStartRef.current = null;
      }}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: DUR.slow, ease: EASE.reveal }}
      style={{
        cursor: 'pointer',
        isolation: 'isolate',
        background: '#09090d',
        touchAction: 'pan-y',
      }}
    >
      {/* 牌面固定在完整首屏；使用 h-full 貼齊實際容器高度，避免與 safe-area 產生多餘捲動。 */}
      <div className="sticky top-0 h-full w-full overflow-hidden">
        <motion.img
          src={card.img}
          alt=""
          aria-hidden="true"
          draggable={false}
          className="pointer-events-none absolute object-cover"
          initial={{ opacity: 0.78, scale: reduceMotion ? 1.04 : 1.075, rotate: reversed ? 180 : 0 }}
          animate={{ opacity: 1, scale: 1.04, rotate: reversed ? 180 : 0 }}
          transition={{ duration: reduceMotion ? DUR.fast : DUR.slow, ease: EASE.reveal }}
          style={{
            inset: -3,
            width: 'calc(100% + 6px)',
            height: 'calc(100% + 6px)',
            objectPosition: 'center 32%',
            filter: 'brightness(0.9) saturate(0.92) contrast(1.02)',
          }}
        />

        {/* 保留中央人物亮度，並在四周與文字所在的下半部提供穩定暗底保護。 */}
        <div
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              'radial-gradient(ellipse 86% 64% at 50% 32%, rgba(9,9,13,0) 32%, rgba(9,9,13,0.22) 72%, rgba(9,9,13,0.55) 100%), linear-gradient(180deg, rgba(9,9,13,0.28) 0%, rgba(9,9,13,0) 24%, rgba(9,9,13,0.12) 48%, rgba(9,9,13,0.56) 70%, rgba(9,9,13,0.95) 100%)',
          }}
        />

        {/* 返回按鈕有暗底毛玻璃保護，亮色牌面下也清楚可點。 */}
        <div
          className="absolute left-0 top-0 z-20"
          onPointerDown={(event) => event.stopPropagation()}
          onPointerUp={(event) => event.stopPropagation()}
        >
          <BackButton onClick={onClose} scrim />
        </div>
      </div>

      {/* 無邊框閱讀層從牌面下半部升起；內容較長時自然延伸成閱讀頁。 */}
      <motion.section
        className="relative z-[3] min-h-[50%] px-5 text-left sm:px-6"
        initial={{ y: reduceMotion ? 0 : 24, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{
          duration: reduceMotion ? DUR.fast : DUR.base,
          delay: reduceMotion ? 0 : 0.12,
          ease: EASE.out,
        }}
        style={{
          marginTop: '-48dvh',
          paddingTop: 'clamp(72px, 10dvh, 102px)',
          paddingBottom: 'calc(var(--safe-bottom) + 36px)',
          background:
            'linear-gradient(180deg, rgba(9,9,13,0) 0%, rgba(9,9,13,0.08) 18%, rgba(9,9,13,0.28) 38%, rgba(9,9,13,0.62) 60%, rgba(9,9,13,0.88) 82%, #09090d 100%)',
        }}
      >
        <motion.div
          className="flex items-center gap-2 font-display"
          initial={{ opacity: 0, y: reduceMotion ? 0 : 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: DUR.fast, delay: reduceMotion ? 0 : 0.18, ease: EASE.out }}
          style={{ fontSize: 11, letterSpacing: 3.2, color: GOLD, textShadow: ts }}
        >
          {pos?.cn ?? card.roman}
          <span className="h-px w-7" style={{ background: gold(0.58) }} />
          <span style={{ color: reversed ? MUTED : GOLD }}>{reversed ? '逆 位' : '正 位'}</span>
        </motion.div>

        <motion.div
          id={titleId}
          initial={{ opacity: 0, y: reduceMotion ? 0 : 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: DUR.base, delay: reduceMotion ? 0 : 0.22, ease: EASE.out }}
          style={{
            marginTop: 7,
            fontFamily: 'var(--font-serif)',
            fontWeight: 300,
            fontSize: 'clamp(30px, 8.6vw, 38px)',
            lineHeight: 1.12,
            letterSpacing: 6,
            color: PARCHMENT,
            textShadow: ts,
          }}
        >
          {card.cn}
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: reduceMotion ? 0 : 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: DUR.base, delay: reduceMotion ? 0 : 0.27, ease: EASE.out }}
          style={{
            marginTop: 6,
            fontFamily: 'var(--font-cormorant)',
            fontStyle: 'italic',
            fontSize: 18,
            letterSpacing: 1.4,
            color: GOLD_BRIGHT,
            textShadow: ts,
          }}
        >
          {card.en}
        </motion.div>

        <OrnDivider w={112} color={GOLD} style={{ marginTop: 20 }} />

        <ul
          aria-label={`${reversed ? '逆位' : '正位'}關鍵字`}
          className="mt-4 flex list-none flex-wrap gap-2 p-0"
        >
          {keywords.map((keyword, index) => (
            <motion.li
              key={keyword}
              initial={{ opacity: 0, y: reduceMotion ? 0 : 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{
                duration: DUR.fast,
                delay: reduceMotion ? 0 : 0.32 + index * 0.07,
                ease: EASE.out,
              }}
              className="rounded-full border px-3 py-1 font-serif"
              style={{
                borderColor: gold(0.24),
                background: 'rgba(10,9,16,0.5)',
                boxShadow: `inset 0 0 0 1px ${gold(0.035)}`,
                backdropFilter: 'blur(8px)',
                WebkitBackdropFilter: 'blur(8px)',
                fontSize: 12,
                lineHeight: 1.5,
                letterSpacing: 2,
                color: GOLD_BRIGHT,
                textShadow: ts,
              }}
            >
              {keyword}
            </motion.li>
          ))}
        </ul>

        <motion.p
          id={descriptionId}
          initial={{ opacity: 0, y: reduceMotion ? 0 : 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: DUR.base, delay: reduceMotion ? 0 : 0.48, ease: EASE.out }}
          style={{
            margin: '16px 0 0',
            maxWidth: '22rem',
            fontFamily: 'var(--font-serif)',
            fontWeight: 300,
            fontSize: 'clamp(14.5px, 4vw, 16.5px)',
            lineHeight: 1.9,
            letterSpacing: 0.6,
            color: 'rgba(236,230,216,0.95)',
            textShadow: ts,
          }}
        >
          {meaning}
        </motion.p>

        <div
          aria-hidden="true"
          className="flex items-center gap-3"
          style={{
            marginTop: 24,
            color: MUTED,
          }}
        >
          <span className="h-px w-7" style={{ background: gold(0.28) }} />
          <span className="font-serif text-[11px] tracking-[3px]">輕 觸 任 意 處 關 閉</span>
        </div>
      </motion.section>
    </motion.div>
  );
}
