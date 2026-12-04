'use client';

// The original 23 KB of inline SVG paths now lives in a cacheable static asset,
// keeping it out of the initial client JavaScript and React reconciliation.
export default function CrystalBall({ size = 180 }: { size?: number }) {
  const height = Math.round((size * 205.729) / 218.499);

  return (
    <img
      src="/crystal-ball.svg"
      alt=""
      aria-hidden="true"
      draggable={false}
      decoding="async"
      fetchPriority="high"
      width={size}
      height={height}
      className="overflow-visible"
      style={{ opacity: 0.92 }}
    />
  );
}
