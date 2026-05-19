// Voting window: Asia/Colombo (UTC+5:30)
// Open:  2026-05-30 18:00 LKT = 2026-05-30 12:30 UTC
// Close: 2026-05-31 18:00 LKT = 2026-05-31 12:30 UTC

export const VOTING_OPEN  = new Date(process.env.NEXT_PUBLIC_VOTING_OPEN  || '2026-05-30T12:30:00Z');
export const VOTING_CLOSE = new Date(process.env.NEXT_PUBLIC_VOTING_CLOSE || '2026-05-31T12:30:00Z');

export type VotingStatus = 'before' | 'open' | 'closed';

export function getVotingStatus(forceClose = false, forceOpen = false): VotingStatus {
  if (forceClose) return 'closed';
  const now = new Date();
  if (forceOpen || (now >= VOTING_OPEN && now < VOTING_CLOSE)) return 'open';
  if (now < VOTING_OPEN) return 'before';
  return 'closed';
}

export function getTimeUntilOpen(): number {
  return Math.max(0, VOTING_OPEN.getTime() - Date.now());
}

export function getTimeUntilClose(): number {
  return Math.max(0, VOTING_CLOSE.getTime() - Date.now());
}

export function formatCountdown(ms: number): { days: number; hours: number; minutes: number; seconds: number } {
  const totalSeconds = Math.floor(ms / 1000);
  const days    = Math.floor(totalSeconds / 86400);
  const hours   = Math.floor((totalSeconds % 86400) / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;
  return { days, hours, minutes, seconds };
}
