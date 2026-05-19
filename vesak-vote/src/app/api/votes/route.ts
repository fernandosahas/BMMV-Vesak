import { NextRequest, NextResponse } from 'next/server';
import { getServiceClient } from '@/lib/supabase';
import { hashIp } from '@/lib/auth';
import { getVotingStatus } from '@/lib/voting-time';
import { MAX_VOTES_PER_DEVICE, MAX_VOTES_PER_IP, VOTE_COOLDOWN_MS } from '@/lib/constants';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { lanternId, deviceId, fingerprint } = body;

    if (!lanternId || !deviceId || !fingerprint) {
      return NextResponse.json({ error: 'Missing required fields' }, { status: 400 });
    }

    // Sanitize inputs
    if (typeof lanternId !== 'string' || !/^[0-9a-f-]{36}$/.test(lanternId))
      return NextResponse.json({ error: 'Invalid lantern ID' }, { status: 400 });
    if (typeof deviceId !== 'string' || deviceId.length > 64)
      return NextResponse.json({ error: 'Invalid device ID' }, { status: 400 });
    if (typeof fingerprint !== 'string' || fingerprint.length > 64)
      return NextResponse.json({ error: 'Invalid fingerprint' }, { status: 400 });

    const supabase = getServiceClient();

    // Check voting window
    const { data: configs } = await supabase.from('app_config').select('*');
    const config = Object.fromEntries((configs || []).map(c => [c.key, c.value]));
    const status = getVotingStatus(config.voting_force_closed === 'true', config.voting_force_open === 'true');

    if (status !== 'open') {
      return NextResponse.json({ error: status === 'before' ? 'Voting has not started yet' : 'Voting is closed' }, { status: 403 });
    }

    // Get IP
    const ip = request.headers.get('x-forwarded-for')?.split(',')[0]?.trim()
      || request.headers.get('x-real-ip')
      || '0.0.0.0';
    const ipHash = hashIp(ip);

    // Check lantern exists
    const { data: lantern } = await supabase.from('lanterns').select('id').eq('id', lanternId).eq('is_active', true).single();
    if (!lantern) return NextResponse.json({ error: 'Lantern not found' }, { status: 404 });

    // Check device tracking
    const { data: device } = await supabase
      .from('device_tracking')
      .select('*')
      .eq('device_id', deviceId)
      .maybeSingle();

    if (device?.is_blocked) {
      return NextResponse.json({ error: 'Device is blocked from voting' }, { status: 403 });
    }

    const maxVotes = parseInt(config.max_votes_per_device || '5', 10);
    const cooldown = parseInt(config.vote_cooldown_seconds || '10', 10) * 1000;

    if (device && device.total_votes >= maxVotes) {
      return NextResponse.json({ error: 'Vote limit reached', code: 'VOTE_LIMIT' }, { status: 429 });
    }

    if (device?.last_voted_at) {
      const sinceLastVote = Date.now() - new Date(device.last_voted_at).getTime();
      if (sinceLastVote < cooldown) {
        const remainingSeconds = Math.ceil((cooldown - sinceLastVote) / 1000);
        return NextResponse.json({ error: `Please wait ${remainingSeconds}s`, code: 'COOLDOWN', remaining: remainingSeconds }, { status: 429 });
      }
    }

    // Soft IP rate limiting
    const { count: ipCount } = await supabase
      .from('votes')
      .select('*', { count: 'exact', head: true })
      .eq('ip_hash', ipHash);
    if ((ipCount || 0) >= MAX_VOTES_PER_IP) {
      return NextResponse.json({ error: 'Too many votes from this network' }, { status: 429 });
    }

    // Insert vote
    const { error: voteError } = await supabase.from('votes').insert({
      lantern_id: lanternId,
      device_id: deviceId,
      fingerprint,
      ip_hash: ipHash,
    });

    if (voteError) {
      console.error('Vote insert error:', voteError);
      return NextResponse.json({ error: 'Failed to record vote' }, { status: 500 });
    }

    // Update device tracking
    const newTotal = (device?.total_votes || 0) + 1;
    await supabase.from('device_tracking').upsert({
      device_id: deviceId,
      fingerprint,
      ip_hash: ipHash,
      total_votes: newTotal,
      last_voted_at: new Date().toISOString(),
    }, { onConflict: 'device_id' });

    return NextResponse.json({
      success: true,
      votesRemaining: maxVotes - newTotal,
    });

  } catch (err) {
    console.error('Vote API error:', err);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
