'use client';
import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Clock } from 'lucide-react';
import { VOTE_COOLDOWN_MS } from '@/lib/constants';

interface CooldownIndicatorProps {
  lastVotedAt: number | null;
  onReady: () => void;
}

export function CooldownIndicator({ lastVotedAt, onReady }: CooldownIndicatorProps) {
  const [remaining, setRemaining] = useState(0);

  useEffect(() => {
    if (!lastVotedAt) { setRemaining(0); return; }
    const update = () => {
      const r = Math.max(0, VOTE_COOLDOWN_MS - (Date.now() - lastVotedAt));
      setRemaining(r);
      if (r === 0) onReady();
    };
    update();
    const interval = setInterval(update, 200);
    return () => clearInterval(interval);
  }, [lastVotedAt, onReady]);

  const progress = lastVotedAt ? (VOTE_COOLDOWN_MS - remaining) / VOTE_COOLDOWN_MS : 1;

  return (
    <AnimatePresence>
      {remaining > 0 && (
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -10 }}
          className="flex items-center justify-center gap-2 text-gold-600 text-sm font-body"
        >
          <Clock size={14} className="text-amber-500" />
          <span>Next vote in <strong className="text-amber-400 font-display">{Math.ceil(remaining / 1000)}s</strong></span>
          <div className="w-20 h-1 bg-vesak-border rounded-full overflow-hidden">
            <motion.div
              className="h-full bg-amber-500 rounded-full"
              style={{ width: `${progress * 100}%` }}
            />
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
