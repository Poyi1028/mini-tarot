'use client';

import { useEffect, useRef, useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { gold } from '@/lib/constants';
import { EASE, SPRING_TAP, TAP } from '@/lib/motion';
import { useManagedTimeouts } from '@/hooks/useManagedTimeouts';
import Starfield from './Starfield';
import CardBack from './CardBack';

// ── Tunables ────────────────────────────────────────────────────────────────
const N_DECK = 12; // divisible by 3 → even left/mid/right piles (fewer = smoother on phones)
const CARD_W = 84; // card-back size — ratio matches the 300×527 artwork
const CARD_H = 148;
const SCATTER_MS = 140; // re-randomise the spread at most this often while dragging

// The one spring the user asked for — weighty, slightly settled.
const SPRING = { type: 'spring', stiffness: 100, damping: 20 } as const;

type Phase = 'shuffle' | 'gather' | 'cut' | 'merge';

interface ShuffleCard {
  id: number;
  x: number;
  y: number;
  rot: number;
  z: number;
  pile: number;
}

const rand = (n: number) => (Math.random() - 0.5) * 2 * n;

function computeBounds(w: number, h: number) {
  const spreadX = Math.max(44, Math.min(130, Math.floor(w / 2 - CARD_W / 2 - 20)));
  const spreadY = Math.max(28, Math.min(84, Math.floor(h / 2 - CARD_H / 2 - 18)));
  const pileGap = Math.max(CARD_W + 10, Math.min(116, Math.floor((w - CARD_W - 28) / 2)));
  return { spreadX, spreadY, pileGap };
}

// A neat face-down stack at center, with tiny per-card offsets so it reads as a
// real pile rather than one flat card.
function stack(): ShuffleCard[] {
  return Array.from({ length: N_DECK }, (_, i) => ({
    id: i,
    x: rand(4),
    y: rand(4) - i * 0.3,
    rot: rand(3),
    z: i,
    pile: 0,
  }));
}

export default function ShuffleScreen({ onComplete }: { onComplete: () => void }) {
  const [cards, setCards] = useState<ShuffleCard[]>(stack);
  const [phase, setPhase] = useState<Phase>('shuffle');
  const [moved, setMoved] = useState(false);
  const [hoverPile, setHoverPile] = useState<number | null>(null);
  const [bounds, setBounds] = useState(() => computeBounds(375, 420));

  const stageRef = useRef<HTMLDivElement>(null);
  const boundsRef = useRef(bounds);
  const phaseRef = useRef<Phase>('shuffle');
  const movedRef = useRef(false);
  const doneRef = useRef(false);
  const lastScatterRef = useRef(0);
  const reduceMotion = useReducedMotion();
  const schedule = useManagedTimeouts();

  useEffect(() => {
    const el = stageRef.current;
    if (!el) return;

    const update = () => {
      const next = computeBounds(el.clientWidth, el.clientHeight);
      boundsRef.current = next;
      setBounds(next);
    };

    update();
    if (typeof ResizeObserver === 'undefined') return;
    const ro = new ResizeObserver(update);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  function setPhaseBoth(next: Phase) {
    phaseRef.current = next;
    setPhase(next);
  }

  // Smear: fling every card to a fresh random spot within the measured stage.
  function scatter() {
    const { spreadX, spreadY } = boundsRef.current;
    setCards((prev) =>
      prev.map((c, i) => ({
        ...c,
        x: rand(spreadX),
        y: rand(spreadY),
        rot: rand(26),
        z: i,
      })),
    );
  }

  function finishShuffle() {
    if (doneRef.current) return;
    doneRef.current = true;
    setPhaseBoth('gather');
    setCards((prev) =>
      prev.map((c, i) => ({ ...c, x: rand(5), y: rand(5) - i * 0.3, rot: rand(4), z: i })),
    );
    // After the gather settles, fan out into the three cut piles.
    schedule(() => {
      setPhaseBoth('cut');
      const { pileGap } = boundsRef.current;
      setCards((prev) =>
        prev.map((c, i) => {
          const pile = i % 3;
          return {
            ...c,
            pile,
            x: (pile - 1) * pileGap + rand(3),
            y: rand(3) - Math.floor(i / 3) * 0.5,
            rot: rand(3),
            z: i,
          };
        }),
      );
    }, reduceMotion ? 0 : 720);
  }

  function onDragMove() {
    if (phaseRef.current !== 'shuffle') return;
    if (!movedRef.current) {
      movedRef.current = true;
      setMoved(true);
    }
    const now = performance.now();
    if (now - lastScatterRef.current > SCATTER_MS) {
      lastScatterRef.current = now;
      scatter();
    }
  }

  // Release-to-finish: once the deck has actually been rubbed, letting go gathers
  // it and moves on to the cut. A bare tap (no movement) does nothing.
  function onDragRelease() {
    if (phaseRef.current === 'shuffle' && movedRef.current) finishShuffle();
  }

  function selectPile(p: number) {
    if (phaseRef.current !== 'cut') return;
    setHoverPile(p);
    setPhaseBoth('merge');
    const tx = (p - 1) * boundsRef.current.pileGap;
    setCards((prev) =>
      prev.map((c, i) =>
        c.pile === p
          ? { ...c, x: tx + rand(3), y: rand(3), rot: rand(4), z: 200 + i }
          : { ...c, x: tx + rand(3), y: rand(3), rot: rand(7), z: i },
      ),
    );
    schedule(onComplete, reduceMotion ? 0 : 1100);
  }

  const { pileGap } = bounds;

  return (
    <div
      className="absolute inset-0 flex flex-col overflow-hidden"
      style={{
        paddingTop: 'calc(var(--safe-top) + 22px)',
        paddingBottom: 'calc(var(--safe-bottom) + 18px)',
      }}
    >
      <Starfield density={20} seed={11} />

      {/* Header */}
      <div
        className="relative z-[3] shrink-0 px-6 text-center transition-opacity duration-[600ms]"
        style={{ opacity: phase === 'merge' ? 0.2 : 1 }}
      >
        <div className="mb-2.5 pl-[5px] font-display text-[10px] tracking-[5px] text-gold/80">
          {phase === 'shuffle' || phase === 'gather' ? 'SHUFFLE' : 'CUT THE DECK'}
        </div>
        <div className="min-h-[54px] whitespace-pre-line text-[15px] font-light leading-[1.75] tracking-[3px] text-parchment/88">
          {phase === 'shuffle' && '按住牌堆、左右揉搓\n讓牌在桌面流轉、與你共振'}
          {phase === 'gather' && '能量已注入'}
          {(phase === 'cut' || phase === 'merge') && (
            <motion.span
              className="pl-[3px] text-gold"
              style={{ textShadow: `0 0 14px ${gold(0.55)}` }}
              animate={{ opacity: reduceMotion ? 1 : [0.55, 1, 0.55] }}
              transition={
                reduceMotion ? { duration: 0 } : { duration: 2.4, repeat: Infinity, ease: 'easeInOut' }
              }
            >
              請直覺選擇其中一疊牌堆
            </motion.span>
          )}
        </div>
      </div>

      {/* Card stage — fills the remaining middle band so cards never collide with header/footer */}
      <div
        ref={stageRef}
        className="relative z-[2] flex min-h-0 w-full flex-1 touch-none select-none items-center justify-center"
      >
        <motion.div
          className="relative h-full w-full"
          initial={{ opacity: 0, scale: 0.97 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.6, ease: EASE.out }}
          style={{ transformOrigin: 'center' }}
        >
          {/* Whole pile breathes up and down while idle. */}
          <motion.div
            className="relative h-full w-full"
            animate={{ y: reduceMotion ? 0 : [0, -4, 0] }}
            transition={
              reduceMotion ? { duration: 0 } : { duration: 5.5, repeat: Infinity, ease: 'easeInOut' }
            }
          >
            {cards.map((c) => (
              <motion.div
                key={c.id}
                className="absolute left-1/2 top-1/2"
                style={{ zIndex: c.z, marginLeft: -CARD_W / 2, marginTop: -CARD_H / 2 }}
                initial={false}
                animate={{ x: c.x, y: c.y, rotate: c.rot }}
                transition={SPRING}
              >
                <CardBack w={CARD_W} h={CARD_H} />
              </motion.div>
            ))}

            {/* Drag-to-shuffle gesture surface (only while shuffling) */}
            {phase === 'shuffle' && (
              <motion.div
                className="absolute inset-0 z-[150]"
                style={{ cursor: 'grab' }}
                role="button"
                tabIndex={0}
                aria-label="左右拖曳洗牌；使用鍵盤時按 Enter 完成洗牌"
                whileTap={{ cursor: 'grabbing' }}
                drag
                dragConstraints={{ left: 0, right: 0, top: 0, bottom: 0 }}
                dragElastic={0.35}
                dragSnapToOrigin
                onKeyDown={(event) => {
                  if (event.key !== 'Enter' && event.key !== ' ') return;
                  event.preventDefault();
                  movedRef.current = true;
                  setMoved(true);
                  finishShuffle();
                }}
                onDrag={onDragMove}
                onDragEnd={onDragRelease}
              />
            )}

            {/* Pile tap zones + aligned labels (only while cutting) */}
            {phase === 'cut' && (
              <div className="absolute inset-0 z-[200]">
                {[0, 1, 2].map((p) => {
                  const active = hoverPile === p;
                  return (
                    <motion.button
                      key={p}
                      type="button"
                      aria-label={`選擇${['左', '中', '右'][p]}側牌堆`}
                      onClick={() => selectPile(p)}
                      whileTap={TAP}
                      transition={SPRING_TAP}
                      className="absolute left-1/2 top-1/2 flex cursor-pointer flex-col items-center border-none bg-transparent p-0"
                      style={{
                        width: CARD_W + 8,
                        height: CARD_H + 40,
                        marginLeft: (p - 1) * pileGap - (CARD_W + 8) / 2,
                        marginTop: -(CARD_H + 8) / 2,
                      }}
                      onMouseEnter={() => setHoverPile(p)}
                      onMouseLeave={() => setHoverPile(null)}
                      onPointerDown={() => setHoverPile(p)}
                      onFocus={() => setHoverPile(p)}
                      onBlur={() => setHoverPile(null)}
                    >
                      <div
                        className="w-full rounded-lg transition-shadow duration-200"
                        style={{
                          height: CARD_H + 8,
                          boxShadow: active
                            ? `0 0 26px ${gold(0.45)}, inset 0 0 0 1px ${gold(0.55)}`
                            : `inset 0 0 0 1px ${gold(0.12)}`,
                        }}
                      />
                      <span
                        className="mt-3 pl-[4px] text-center text-[11px] tracking-[4px] transition-colors duration-200"
                        style={{ color: active ? 'var(--color-gold)' : 'var(--color-muted)' }}
                      >
                        {['左', '中', '右'][p]}
                      </span>
                    </motion.button>
                  );
                })}
              </div>
            )}
          </motion.div>
        </motion.div>
      </div>

      {/* Footer hint */}
      <div className="relative z-[3] flex h-12 shrink-0 items-center justify-center">
        {phase === 'shuffle' && (
          <div className="pl-[4px] text-[11px] tracking-[4px] text-muted">
            {moved ? '放 開 即 完 成 洗 牌' : '按 住 ・ 左 右 揉 搓'}
          </div>
        )}
        {phase === 'cut' && (
          <div className="pl-[3px] text-[11px] tracking-[3px] text-muted/85">
            輕 觸 任 一 牌 堆 切 牌
          </div>
        )}
      </div>
    </div>
  );
}
