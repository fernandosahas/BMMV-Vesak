'use client';
import { motion } from 'framer-motion';
import { MAX_VOTES_PER_DEVICE } from '@/lib/constants';

interface VoteBudgetProps {
  votesUsed: number;
}

export function VoteBudget({ votesUsed: used }: VoteBudgetProps) {
  const remaining = MAX_VOTES_PER_DEVICE - used;

  return (
    <div className="flex flex-col items-center gap-2">
      <p className="text-gold-500 text-xs font-body uppercase tracking-widest">Your Votes</p>
      <div className="flex gap-2">
        {Array.from({ length: MAX_VOTES_PER_DEVICE }, (_, i) => {
          const isUsed = i < used;
          return (
            <motion.div
              key={i}
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ delay: i * 0.08, type: 'spring', stiffness: 300 }}
              className={`w-8 h-8 rounded-full border-2 flex items-center justify-center text-lg
                ${isUsed
                  ? 'bg-gold-600/20 border-gold-700/40 text-gold-700'
                  : 'bg-gold-500/10 border-gold-500/40 text-gold-300 animate-glow-pulse'
                }`}
            >
              🏮
            </motion.div>
          );
        })}
      </div>
      <p className="text-gold-600 text-xs font-body">
        {remaining > 0
          ? <><span className="text-gold-300 font-semibold">{remaining}</span> votes remaining</>
          : <span className="text-rose-400">All votes cast — Thank you!</span>
        }
      </p>
    </div>
  );
}
