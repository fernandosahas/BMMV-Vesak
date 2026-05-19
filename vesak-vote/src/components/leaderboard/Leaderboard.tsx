'use client';
import { motion, AnimatePresence } from 'framer-motion';
import Image from 'next/image';
import { Trophy, Flame } from 'lucide-react';
import { LanternIllustration } from '@/components/ui/LanternIllustration';
import { Database } from '@/lib/supabase';

type VoteCount = Database['public']['Views']['vote_counts']['Row'];

interface LeaderboardProps {
  lanterns: VoteCount[];
}

const RANK_STYLES = [
  { bg: 'bg-gradient-to-r from-yellow-900/40 to-amber-900/20', border: 'border-yellow-500/40', text: 'text-yellow-300', icon: '🥇' },
  { bg: 'bg-gradient-to-r from-gray-800/40 to-zinc-800/20',   border: 'border-gray-400/30',   text: 'text-gray-300',   icon: '🥈' },
  { bg: 'bg-gradient-to-r from-amber-900/40 to-orange-900/20', border: 'border-amber-700/40', text: 'text-amber-600',  icon: '🥉' },
];

export function Leaderboard({ lanterns }: LeaderboardProps) {
  const sorted = [...lanterns].sort((a, b) => b.vote_count - a.vote_count);
  const total = sorted.reduce((sum, l) => sum + l.vote_count, 0);

  return (
    <section aria-labelledby="leaderboard-title">
      <div className="flex items-center gap-3 mb-6">
        <Trophy className="text-gold-400" size={20} />
        <h2 id="leaderboard-title" className="font-display text-gold-300 text-lg font-semibold">Live Leaderboard</h2>
        <span className="text-gold-600 text-xs font-body ml-auto italic">Updating in realtime</span>
      </div>

      <div className="space-y-2">
        <AnimatePresence mode="popLayout">
          {sorted.map((lantern, idx) => {
            const rank = idx + 1;
            const pct = total > 0 ? (lantern.vote_count / total) * 100 : 0;
            const style = RANK_STYLES[idx] || null;

            return (
              <motion.div
                key={lantern.id}
                layout
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 20 }}
                transition={{ duration: 0.4, ease: 'easeOut', delay: idx * 0.03 }}
                className={`relative flex items-center gap-3 p-3 rounded-xl border transition-all duration-500
                  ${style ? `${style.bg} ${style.border}` : 'bg-vesak-card/50 border-vesak-border/50'}
                  ${rank <= 3 ? 'glow-gold' : ''}`}
              >
                {/* Rank */}
                <div className="w-7 text-center shrink-0">
                  {rank <= 3
                    ? <span className="text-lg">{style!.icon}</span>
                    : <span className="font-display text-gold-600 text-sm">{rank}</span>
                  }
                </div>

                {/* Thumbnail */}
                <div className="w-10 h-14 rounded-lg overflow-hidden shrink-0 bg-vesak-deep/50">
                  {lantern.image_url ? (
                    <Image src={lantern.image_url} alt={lantern.title} width={40} height={56} className="object-cover w-full h-full" />
                  ) : (
                    <LanternIllustration number={lantern.number} />
                  )}
                </div>

                {/* Info */}
                <div className="flex-1 min-w-0">
                  <p className="font-display text-gold-200 text-xs font-semibold truncate">{lantern.title}</p>
                  <p className="text-gold-600 text-xs truncate">{lantern.team_name}</p>

                  {/* Progress bar */}
                  <div className="mt-1.5 h-1 bg-vesak-border/50 rounded-full overflow-hidden">
                    <motion.div
                      className="h-full bg-gradient-to-r from-gold-600 to-amber-400 rounded-full"
                      initial={{ width: 0 }}
                      animate={{ width: `${pct}%` }}
                      transition={{ duration: 0.6, ease: 'easeOut' }}
                    />
                  </div>
                </div>

                {/* Vote count */}
                <div className="text-right shrink-0">
                  <motion.div
                    key={lantern.vote_count}
                    initial={{ scale: 1.2, color: '#f4c542' }}
                    animate={{ scale: 1, color: rank <= 3 ? style!.text.replace('text-', '') : '#d97706' }}
                    className={`font-display font-bold text-sm ${style ? style.text : 'text-amber-700'}`}
                  >
                    {lantern.vote_count.toLocaleString()}
                  </motion.div>
                  <div className="text-gold-700 text-xs flex items-center gap-0.5 justify-end">
                    <Flame size={8} />
                    {pct.toFixed(1)}%
                  </div>
                </div>
              </motion.div>
            );
          })}
        </AnimatePresence>
      </div>

      {total > 0 && (
        <p className="text-gold-700 text-xs font-body text-center mt-4 italic">
          {total.toLocaleString()} total votes cast
        </p>
      )}
    </section>
  );
}
