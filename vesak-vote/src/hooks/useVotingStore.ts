import { create } from 'zustand';
import { Database } from '@/lib/supabase';

type VoteCount = Database['public']['Views']['vote_counts']['Row'];

interface VotingState {
  lanterns: VoteCount[];
  deviceId: string | null;
  fingerprint: string | null;
  votesUsed: number;
  votesRemaining: number;
  lastVotedAt: number | null;
  votingStatus: 'before' | 'open' | 'closed';
  isLoading: boolean;
  error: string | null;

  setLanterns: (lanterns: VoteCount[]) => void;
  setDeviceInfo: (deviceId: string, fingerprint: string) => void;
  setVotesUsed: (used: number) => void;
  setVotingStatus: (status: 'before' | 'open' | 'closed') => void;
  setLastVotedAt: (ts: number | null) => void;
  setLoading: (loading: boolean) => void;
  setError: (error: string | null) => void;
  updateLanternVoteCount: (lanternId: string, delta: number) => void;
}

export const useVotingStore = create<VotingState>((set) => ({
  lanterns: [],
  deviceId: null,
  fingerprint: null,
  votesUsed: 0,
  votesRemaining: 5,
  lastVotedAt: null,
  votingStatus: 'before',
  isLoading: true,
  error: null,

  setLanterns: (lanterns) => set({ lanterns }),
  setDeviceInfo: (deviceId, fingerprint) => set({ deviceId, fingerprint }),
  setVotesUsed: (used) => set({ votesUsed: used, votesRemaining: 5 - used }),
  setVotingStatus: (status) => set({ votingStatus: status }),
  setLastVotedAt: (ts) => set({ lastVotedAt: ts }),
  setLoading: (isLoading) => set({ isLoading }),
  setError: (error) => set({ error }),
  updateLanternVoteCount: (lanternId, delta) =>
    set(state => ({
      lanterns: state.lanterns.map(l =>
        l.id === lanternId ? { ...l, vote_count: l.vote_count + delta } : l
      ),
    })),
}));
