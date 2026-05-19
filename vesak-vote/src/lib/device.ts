'use client';

import { MAX_VOTES_PER_DEVICE, VOTE_COOLDOWN_MS } from './constants';

export interface DeviceInfo {
  deviceId: string;
  fingerprint: string;
  votesUsed: number;
  lastVotedAt: number | null;
}

const STORAGE_KEY = 'vesak_vote_2026';

export function getStoredDeviceInfo(): DeviceInfo | null {
  if (typeof window === 'undefined') return null;
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    return JSON.parse(raw) as DeviceInfo;
  } catch { return null; }
}

export function saveDeviceInfo(info: DeviceInfo): void {
  if (typeof window === 'undefined') return;
  localStorage.setItem(STORAGE_KEY, JSON.stringify(info));
}

export function incrementLocalVote(info: DeviceInfo): DeviceInfo {
  const updated = { ...info, votesUsed: info.votesUsed + 1, lastVotedAt: Date.now() };
  saveDeviceInfo(updated);
  return updated;
}

export function canVoteLocally(info: DeviceInfo | null): { allowed: boolean; reason?: string } {
  if (!info) return { allowed: true };
  if (info.votesUsed >= MAX_VOTES_PER_DEVICE) return { allowed: false, reason: 'vote_limit' };
  if (info.lastVotedAt && Date.now() - info.lastVotedAt < VOTE_COOLDOWN_MS) {
    const remaining = Math.ceil((VOTE_COOLDOWN_MS - (Date.now() - info.lastVotedAt)) / 1000);
    return { allowed: false, reason: `cooldown:${remaining}` };
  }
  return { allowed: true };
}

export async function generateDeviceId(): Promise<string> {
  // Combine canvas fingerprint + user agent + screen info
  const canvas = document.createElement('canvas');
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.textBaseline = 'top';
    ctx.font = '14px Arial';
    ctx.fillStyle = '#f60';
    ctx.fillRect(125, 1, 62, 20);
    ctx.fillStyle = '#069';
    ctx.fillText('Vesak2026🏮', 2, 15);
  }
  const canvasData = canvas.toDataURL();
  const raw = [
    canvasData.slice(-100),
    navigator.userAgent,
    navigator.language,
    screen.width + 'x' + screen.height,
    screen.colorDepth,
    Intl.DateTimeFormat().resolvedOptions().timeZone,
    navigator.hardwareConcurrency,
  ].join('|');
  
  // Hash using SubtleCrypto
  const encoder = new TextEncoder();
  const data = encoder.encode(raw);
  const hashBuffer = await crypto.subtle.digest('SHA-256', data);
  const hashArray = Array.from(new Uint8Array(hashBuffer));
  return hashArray.map(b => b.toString(16).padStart(2, '0')).join('').slice(0, 32);
}

export async function getOrCreateDeviceInfo(): Promise<DeviceInfo> {
  const stored = getStoredDeviceInfo();
  if (stored?.deviceId && stored?.fingerprint) return stored;

  const fingerprint = await generateDeviceId();
  const deviceId = crypto.randomUUID ? crypto.randomUUID() : fingerprint;
  const info: DeviceInfo = { deviceId, fingerprint, votesUsed: 0, lastVotedAt: null };
  saveDeviceInfo(info);
  return info;
}
