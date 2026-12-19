import React from 'react';

const TONE_MAP = {
  wedding: {
    track: 'bg-weddingsoft/90 border border-wedding/70',
    fill: 'bg-weddingdeep',
  },
  saver1: {
    track: 'bg-saver1soft/90 border border-saver1/70',
    fill: 'bg-saver1deep',
  },
  saver2: {
    track: 'bg-saver2soft/90 border border-saver2/70',
    fill: 'bg-saver2deep',
  },
  butter: {
    track: 'bg-sand border border-beige',
    fill: 'bg-ink/70',
  },
};

export default function ProgressBar({ value = 0, tone = 'wedding', height = 'h-3', className = '' }) {
  const pct = Math.max(0, Math.min(100, (Number(value) || 0) * 100));
  const styles = TONE_MAP[tone] || TONE_MAP.wedding;

  return (
    <div
      className={`w-full overflow-hidden rounded-full ${styles.track} ${height} ${className}`}
      role="progressbar"
      aria-valuenow={Math.round(pct)}
      aria-valuemin={0}
      aria-valuemax={100}
    >
      <div
        className={`h-full rounded-full transition-all duration-500 ease-out ${styles.fill}`}
        style={{ width: `${pct > 0 ? Math.max(pct, 2) : 0}%` }}
      />
    </div>
  );
}
