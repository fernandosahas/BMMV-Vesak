'use client';
import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import Image from 'next/image';
import { Star, Flame } from 'lucide-react';
import { LanternIllustration } from '@/components/ui/LanternIllustration';
import { Database } from '@/lib/supabase';

type VoteCount = Database['public']['Views']['vote_counts']['Row'];

interface LanternCardProps {
  lantern: VoteCount;
  canVote: boolean;
  isVotingOpen: boolean;
  onVote: (lanternId: string) => Promise<void>;
  rank: number;
}

export function LanternCard({ lantern, canVote, isVotingOpen, onVote, rank }: LanternCardProps) {
  const [voting, setVoting] = useState(false);
  const [justVoted, setJustVoted] = useState(false);

  const handleVote = async () => {
    if (!canVote || voting || !isVotingOpen) return;
    setVoting(true);
    try {
      await onVote(lantern.id);
      setJustVoted(true);
      setTimeout(() => setJustVoted(false), 3000);
    } finally {
      setVoting(false);
    }
  };

  const isTopThree = rank <= 3;
  const rankColors = ['', 'text-yellow-300', 'text-gray-300', 'text-amber-600'];
  const rankLabels = ['', '🥇', '🥈', '🥉'];

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.95 }}
      whileHover={{ y: -4 }}
      transition={{ duration: 0.3 }}
      className={`glass-card rounded-2xl overflow-hidden glow-gold-hover group relative
        ${isTopThree ? 'ring-1 ring-gold-500/30' : ''}
        ${justVoted ? 'ring-2 ring-gold-400/60' : ''}`}
    >
      {/* Top badge */}
      {isTopThree && (
        <div className="absolute top-3 left-3 z-10">
          <span className={`text-xl ${rankColors[rank]}`}>{rankLabels[rank]}</span>
        </div>
      )}

      {/* Lantern number badge */}
      <div className="absolute top-3 right-3 z-10 bg-vesak-deep/80 border border-gold-600/30 rounded-full w-8 h-8 flex items-center justify-center">
        <span className="text-gold-400 text-xs font-display font-semibold">{lantern.number}</span>
      </div>

      {/* Image / Illustration */}
      <div className="relative aspect-[3/4] overflow-hidden bg-vesak-deep">
        {lantern.image_url ? (
          <Image
            src={lantern.image_url}
            alt={lantern.title}
            fill
            className="object-cover transition-transform duration-500 group-hover:scale-105"
            sizes="(max-width: 768px) 50vw, 25vw"
          />
        ) : (
          <div className="flex items-center justify-center h-full p-6 animate-lantern-sway">
            <LanternIllustration number={lantern.number} glowing={justVoted} />
          </div>
        )}
        {/* Overlay gradient */}
        <div className="absolute inset-0 bg-gradient-to-t from-vesak-card via-transparent to-transparent" />
      </div>

      {/* Info */}
      <div className="p-4 space-y-3">
        <div>
          <h3 className="font-display text-gold-300 text-sm font-semibold leading-tight line-clamp-1">
            {lantern.title}
          </h3>
          <p className="text-gold-600 text-xs font-body mt-0.5 line-clamp-1">{lantern.team_name}</p>
        </div>

        <p className="text-gold-500/80 text-xs font-body leading-relaxed line-clamp-2 italic">
          {lantern.description}
        </p>

        {/* Vote count */}
        <div className="flex items-center gap-1.5">
          <Flame size={12} className="text-amber-400" />
          <span className="text-amber-300 font-display text-xs font-semibold">
            {lantern.vote_count.toLocaleString()}
          </span>
          <span className="text-gold-600 text-xs">votes</span>
        </div>

        {/* Vote button */}
        {isVotingOpen && (
          <motion.button
            onClick={handleVote}
            disabled={!canVote || voting}
            whileTap={{ scale: 0.96 }}
            className={`w-full py-2.5 rounded-xl font-display text-xs font-semibold tracking-wider uppercase transition-all duration-300
              ${canVote && !voting
                ? 'bg-gradient-to-r from-gold-600 to-amber-500 text-vesak-bg hover:from-gold-500 hover:to-amber-400 shadow-lg shadow-gold-900/30'
                : 'bg-vesak-border/50 text-gold-700 cursor-not-allowed'
              }
              ${justVoted ? 'vote-btn-active' : ''}`}
          >
            <AnimatePresence mode="wait">
              {voting ? (
                <motion.span key="voting" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="flex items-center justify-center gap-1.5">
                  <span className="w-3 h-3 border border-vesak-bg/60 border-t-transparent rounded-full animate-spin" />
                  Voting…
                </motion.span>
              ) : justVoted ? (
                <motion.span key="voted" initial={{ scale: 0.8, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ opacity: 0 }} className="flex items-center justify-center gap-1.5">
                  <Star size={12} fill="currentColor" /> Voted!
                </motion.span>
              ) : (
                <motion.span key="idle" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="flex items-center justify-center gap-1.5">
                  <Star size={12} /> Vote
                </motion.span>
              )}
            </AnimatePresence>
          </motion.button>
        )}
      </div>
    </motion.div>
  );
}
