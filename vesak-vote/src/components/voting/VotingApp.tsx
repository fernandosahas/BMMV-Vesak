'use client';
import { useEffect, useState, useCallback, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import toast from 'react-hot-toast';
import { supabase, Database } from '@/lib/supabase';
import { getVotingStatus, getTimeUntilOpen, getTimeUntilClose } from '@/lib/voting-time';
import { getOrCreateDeviceInfo, incrementLocalVote, canVoteLocally } from '@/lib/device';
import { VOTE_COOLDOWN_MS, MAX_VOTES_PER_DEVICE, APP_NAME, COMPETITION_TITLE } from '@/lib/constants';
import { LanternCard } from './LanternCard';
import { CooldownIndicator } from './CooldownIndicator';
import { VoteBudget } from './VoteBudget';
import { Leaderboard } from '@/components/leaderboard/Leaderboard';
import { Countdown } from '@/components/ui/Countdown';
import { useConfetti } from '@/hooks/useConfetti';

type VoteCount = Database['public']['Views']['vote_counts']['Row'];

interface Props {
  initialLanterns: VoteCount[];
  initialConfig: Record<string, string>;
}

export function VotingApp({ initialLanterns, initialConfig }: Props) {
  const [lanterns, setLanterns] = useState(initialLanterns);
  const [votesUsed, setVotesUsed] = useState(0);
  const [lastVotedAt, setLastVotedAt] = useState<number | null>(null);
  const [inCooldown, setInCooldown] = useState(false);
  const [activeTab, setActiveTab] = useState<'vote' | 'leaderboard'>('vote');
  const [deviceId, setDeviceId] = useState<string | null>(null);
  const [fingerprint, setFingerprint] = useState<string | null>(null);
  const [votingStatus, setVotingStatus] = useState(() =>
    getVotingStatus(initialConfig.voting_force_closed === 'true', initialConfig.voting_force_open === 'true')
  );
  const { fire: fireConfetti } = useConfetti();
  const deviceInitialized = useRef(false);

  // Init device
  useEffect(() => {
    if (deviceInitialized.current) return;
    deviceInitialized.current = true;

    getOrCreateDeviceInfo().then(async (info) => {
      setDeviceId(info.deviceId);
      setFingerprint(info.fingerprint);

      // Sync with server
      const res = await fetch(`/api/votes/device?deviceId=${encodeURIComponent(info.deviceId)}`);
      if (res.ok) {
        const data = await res.json();
        const serverUsed = Math.max(info.votesUsed, data.votesUsed);
        setVotesUsed(serverUsed);
        if (data.lastVotedAt) setLastVotedAt(new Date(data.lastVotedAt).getTime());
        setVotingStatus(data.votingStatus);
      } else {
        setVotesUsed(info.votesUsed);
        if (info.lastVotedAt) setLastVotedAt(info.lastVotedAt);
      }
    });
  }, []);

  // Realtime subscription
  useEffect(() => {
    const channel = supabase
      .channel('votes-realtime')
      .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'votes' }, async () => {
        const { data } = await supabase.from('vote_counts').select('*').order('vote_count', { ascending: false });
        if (data) setLanterns(data);
      })
      .subscribe();

    return () => { supabase.removeChannel(channel); };
  }, []);

  // Voting status polling
  useEffect(() => {
    const interval = setInterval(() => {
      setVotingStatus(getVotingStatus(
        initialConfig.voting_force_closed === 'true',
        initialConfig.voting_force_open === 'true'
      ));
    }, 5000);
    return () => clearInterval(interval);
  }, [initialConfig]);

  const handleVote = useCallback(async (lanternId: string) => {
    if (!deviceId || !fingerprint) return;

    const localInfo = { deviceId, fingerprint, votesUsed, lastVotedAt };
    const { allowed, reason } = canVoteLocally({ ...localInfo });

    if (!allowed) {
      if (reason?.startsWith('cooldown:')) {
        const secs = reason.split(':')[1];
        toast.error(`Please wait ${secs}s before voting again`);
      } else if (reason === 'vote_limit') {
        toast.error('You have used all your votes!');
      }
      return;
    }

    try {
      const res = await fetch('/api/votes', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ lanternId, deviceId, fingerprint }),
      });

      const data = await res.json();

      if (!res.ok) {
        if (data.code === 'COOLDOWN') {
          toast.error(`Please wait ${data.remaining}s`);
        } else if (data.code === 'VOTE_LIMIT') {
          toast.error('All votes used!');
        } else {
          toast.error(data.error || 'Vote failed');
        }
        return;
      }

      // Success
      const newUsed = votesUsed + 1;
      const now = Date.now();
      incrementLocalVote({ deviceId, fingerprint, votesUsed, lastVotedAt });
      setVotesUsed(newUsed);
      setLastVotedAt(now);
      setInCooldown(true);

      // Optimistic update
      setLanterns(prev => prev.map(l => l.id === lanternId ? { ...l, vote_count: l.vote_count + 1 } : l));

      fireConfetti();
      toast.success(
        `Vote cast! ${data.votesRemaining} vote${data.votesRemaining !== 1 ? 's' : ''} remaining 🏮`,
        { icon: '✨', duration: 4000 }
      );

    } catch {
      toast.error('Network error — please try again');
    }
  }, [deviceId, fingerprint, votesUsed, lastVotedAt, fireConfetti]);

  const remaining = MAX_VOTES_PER_DEVICE - votesUsed;
  const isVotingOpen = votingStatus === 'open';
  const canVote = isVotingOpen && remaining > 0 && !inCooldown;

  return (
    <div className="max-w-7xl mx-auto px-4 py-6 sm:px-6 lg:px-8">

      {/* Header */}
      <header className="text-center mb-8 space-y-3">
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex items-center justify-center gap-3"
        >
          <span className="text-3xl animate-float">🏮</span>
          <span className="text-3xl animate-float" style={{ animationDelay: '0.5s' }}>🪷</span>
          <span className="text-3xl animate-float" style={{ animationDelay: '1s' }}>🏮</span>
        </motion.div>

        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.2 }}>
          <p className="text-gold-600 font-body text-sm uppercase tracking-[0.3em] mb-1">{APP_NAME}</p>
          <h1 className="font-display text-2xl sm:text-4xl lg:text-5xl text-shimmer leading-tight">
            {COMPETITION_TITLE}
          </h1>
        </motion.div>

        {/* Decorative divider */}
        <div className="divider-lotus max-w-xs mx-auto">
          <span className="text-xs">❧</span>
        </div>

        {/* Status banner */}
        <AnimatePresence mode="wait">
          {votingStatus === 'before' && (
            <motion.div key="before" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="py-6">
              <p className="text-gold-400 font-body italic mb-4 text-sm">Voting opens May 30 at 6:00 PM</p>
              <Countdown targetMs={getTimeUntilOpen()} label="Voting opens in" onExpire={() => setVotingStatus('open')} />
            </motion.div>
          )}
          {votingStatus === 'open' && (
            <motion.div key="open" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="py-4">
              <div className="inline-flex items-center gap-2 bg-green-900/20 border border-green-500/30 rounded-full px-4 py-1.5 mb-3">
                <span className="w-2 h-2 bg-green-400 rounded-full animate-pulse" />
                <span className="text-green-400 font-body text-sm">Voting is Open</span>
              </div>
              <Countdown targetMs={getTimeUntilClose()} label="Voting closes in" onExpire={() => setVotingStatus('closed')} />
            </motion.div>
          )}
          {votingStatus === 'closed' && (
            <motion.div key="closed" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              className="inline-flex items-center gap-2 bg-rose-900/20 border border-rose-500/30 rounded-full px-6 py-2 mt-4"
            >
              <span className="text-rose-300 font-display text-sm tracking-wider">✦ Voting Closed ✦</span>
            </motion.div>
          )}
        </AnimatePresence>
      </header>

      {/* Vote budget */}
      {isVotingOpen && (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="mb-6">
          <VoteBudget votesUsed={votesUsed} />
        </motion.div>
      )}

      {/* Cooldown */}
      {isVotingOpen && (
        <div className="mb-4 h-8 flex items-center justify-center">
          <CooldownIndicator lastVotedAt={lastVotedAt} onReady={() => setInCooldown(false)} />
        </div>
      )}

      {/* Tabs */}
      <div className="flex gap-1 p-1 bg-vesak-card/50 border border-vesak-border/50 rounded-2xl mb-6 max-w-xs mx-auto">
        {(['vote', 'leaderboard'] as const).map(tab => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab)}
            className={`flex-1 py-2 px-4 rounded-xl font-display text-xs font-semibold uppercase tracking-wider transition-all duration-300
              ${activeTab === tab ? 'bg-gold-600/20 text-gold-300 border border-gold-600/30' : 'text-gold-600 hover:text-gold-400'}`}
          >
            {tab === 'vote' ? '🏮 Vote' : '🏆 Board'}
          </button>
        ))}
      </div>

      {/* Content */}
      <AnimatePresence mode="wait">
        {activeTab === 'vote' ? (
          <motion.div key="vote" initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: 20 }}>
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3 sm:gap-4">
              <AnimatePresence>
                {lanterns.map((lantern) => (
                  <LanternCard
                    key={lantern.id}
                    lantern={lantern}
                    rank={lantern.rank}
                    canVote={canVote}
                    isVotingOpen={isVotingOpen}
                    onVote={handleVote}
                  />
                ))}
              </AnimatePresence>
            </div>
          </motion.div>
        ) : (
          <motion.div key="leaderboard" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }}>
            <Leaderboard lanterns={lanterns} />
          </motion.div>
        )}
      </AnimatePresence>

      {/* Footer */}
      <footer className="mt-12 text-center">
        <div className="divider-lotus max-w-sm mx-auto mb-4">
          <span className="text-xs">🪷</span>
        </div>
        <p className="text-gold-700 text-xs font-body italic">
          May the light of Dhamma guide us — Badulla Central College, Vesak {new Date().getFullYear()}
        </p>
        <p className="text-gold-800 text-xs mt-1">
          <a href="/admin" className="hover:text-gold-600 transition-colors">Admin</a>
        </p>
      </footer>
    </div>
  );
}
