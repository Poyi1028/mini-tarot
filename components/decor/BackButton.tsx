'use client';

import { motion } from 'framer-motion';
import { TAP, SPRING_TAP } from '@/lib/motion';

export default function BackButton({
  onClick,
  top,
  inline = false,
  scrim = false,
}: {
  onClick: () => void;
  top?: number | string;
  inline?: boolean;
  scrim?: boolean;
}) {
  return (
    <motion.button
      type="button"
      onClick={onClick}
      aria-label="返回"
      style={
        inline
          ? undefined
          : { top: top ?? 'calc(var(--safe-top) + 10px)' }
      }
      whileTap={TAP}
      transition={SPRING_TAP}
      className={`${
        inline ? 'relative' : 'absolute left-3 z-20'
      } flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-gold-soft transition-[color,opacity,transform,background-color] duration-200 active:opacity-75 ${
        scrim
          ? 'border border-gold/20 bg-ink/55 backdrop-blur-md'
          : 'bg-transparent'
      }`}
    >
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true">
        <path
          d="M15 6l-6 6 6 6"
          stroke="currentColor"
          strokeWidth="1.8"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    </motion.button>
  );
}
