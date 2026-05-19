import { NextRequest, NextResponse } from 'next/server';
import { getServiceClient } from '@/lib/supabase';
import { MAX_VOTES_PER_DEVICE } from '@/lib/constants';
import { getVotingStatus } from '@/lib/voting-time';

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const deviceId = searchParams.get('deviceId');
  if (!deviceId) return NextResponse.json({ error: 'Missing deviceId' }, { status: 400 });

  const supabase = getServiceClient();
  const { data: configs } = await supabase.from('app_config').select('*');
  const config = Object.fromEntries((configs || []).map(c => [c.key, c.value]));

  const { data: device } = await supabase
    .from('device_tracking')
    .select('total_votes, last_voted_at, is_blocked')
    .eq('device_id', deviceId)
    .maybeSingle();

  const maxVotes = parseInt(config.max_votes_per_device || '5', 10);
  const status = getVotingStatus(config.voting_force_closed === 'true', config.voting_force_open === 'true');

  return NextResponse.json({
    votesUsed: device?.total_votes || 0,
    votesRemaining: maxVotes - (device?.total_votes || 0),
    isBlocked: device?.is_blocked || false,
    lastVotedAt: device?.last_voted_at || null,
    votingStatus: status,
  });
}
