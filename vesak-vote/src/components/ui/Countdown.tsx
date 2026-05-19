'use client';
import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { formatCountdown } from '@/lib/voting-time';

interface CountdownProps {
  targetMs: number;
  label: string;
  onExpire?: () => void;
}

export function Countdown({ targetMs, label, onExpire }: CountdownProps) {
  const [remaining, setRemaining] = useState(targetMs);

  useEffect(() => {
    const interval = setInterval(() => {
      setRemaining(prev => {
        const next = Math.max(0, prev - 1000);
        if (next === 0) { onExpire?.(); clearInterval(interval); }
        return next;
      });
    }, 1000);
    return () => clearInterval(interval);
  }, [onExpire]);

  const { days, hours, minutes, seconds } = formatCountdown(remaining);

  const blocks = [
    { value: days,    label: 'Days' },
    { value: hours,   label: 'Hours' },
    { value: minutes, label: 'Min' },
    { value: seconds, label: 'Sec' },
  ].filter((b, i) => i > 0 || b.value > 0);

  return (
    <div className="flex flex-col items-center gap-4">
      <p className="text-gold-400/60 font-body text-sm uppercase tracking-widest">{label}</p>
      <div className="flex gap-3">
        {blocks.map(({ value, label: l }) => (
          <motion.div
            key={l}
            className="countdown-block"
            animate={{ scale: [1, 1.05, 1] }}
            transition={{ duration: 0.3, ease: 'easeOut' }}
          >
            <motion.div
              key={value}
              initial={{ y: -10, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              className="text-3xl sm:text-4xl font-display text-gold-300 text-glow tabular-nums"
            >
              {String(value).padStart(2, '0')}
            </motion.div>
            <div className="text-xs text-gold-600 font-body uppercase tracking-wider mt-1">{l}</div>
          </motion.div>
        ))}
      </div>
    </div>
  );
}
