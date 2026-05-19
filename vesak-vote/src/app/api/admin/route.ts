import { NextRequest, NextResponse } from 'next/server';
import { getServiceClient } from '@/lib/supabase';
import { getAdminSession, signAdminToken, verifyAdminToken } from '@/lib/auth';

// POST /api/admin - login
export async function POST(request: NextRequest) {
  const { username, password } = await request.json();
  if (!username || !password) return NextResponse.json({ error: 'Missing credentials' }, { status: 400 });

  const db = getServiceClient();
  const { data: admin } = await db.from('admin_users').select('*').eq('username', username).single();
  if (!admin) return NextResponse.json({ error: 'Invalid credentials' }, { status: 401 });

  // In production use bcrypt - simplified here for build
  const bcrypt = await import('bcryptjs').catch(() => null);
  let valid = false;
  if (bcrypt) {
    valid = await bcrypt.compare(password, admin.password_hash);
  } else {
    // Fallback: plain comparison (dev only)
    valid = password === admin.password_hash;
  }
  if (!valid) return NextResponse.json({ error: 'Invalid credentials' }, { status: 401 });

  await db.from('admin_users').update({ last_login: new Date().toISOString() }).eq('id', admin.id);
  const token = await signAdminToken(username);

  const response = NextResponse.json({ success: true, username });
  response.cookies.set('admin_token', token, {
    httpOnly: true, secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax', maxAge: 60 * 60 * 8,
  });
  return response;
}

// GET /api/admin - analytics
export async function GET(request: NextRequest) {
  const session = await getAdminSession();
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const { searchParams } = new URL(request.url);
  const action = searchParams.get('action');
  const db = getServiceClient();

  if (action === 'export') {
    const { data: votes } = await db
      .from('votes')
      .select('id, lantern_id, device_id, ip_hash, created_at, lanterns(number, title, team_name)')
      .order('created_at', { ascending: false });

    const headers = ['Vote ID', 'Lantern #', 'Title', 'Team', 'Device ID', 'IP Hash', 'Timestamp'];
    const rows = (votes || []).map(v => {
      const l = v.lanterns as { number: number; title: string; team_name: string } | null;
      return [v.id, l?.number || '', l?.title || '', l?.team_name || '', v.device_id, v.ip_hash, v.created_at];
    });
    const csv = [headers, ...rows].map(r => r.map(c => `"${String(c).replace(/"/g, '""')}"`).join(',')).join('\n');
    return new NextResponse(csv, { headers: { 'Content-Type': 'text/csv', 'Content-Disposition': 'attachment; filename="votes.csv"' } });
  }

  const [{ data: voteCounts }, { data: devices }, { data: configs }, { count: totalVotes }] = await Promise.all([
    db.from('vote_counts').select('*'),
    db.from('device_tracking').select('*').order('total_votes', { ascending: false }).limit(20),
    db.from('app_config').select('*'),
    db.from('votes').select('*', { count: 'exact', head: true }),
  ]);

  return NextResponse.json({ voteCounts, devices, configs: Object.fromEntries((configs || []).map(c => [c.key, c.value])), totalVotes });
}

// DELETE /api/admin - reset votes
export async function DELETE(request: NextRequest) {
  const session = await getAdminSession();
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const db = getServiceClient();
  const { error: v } = await db.from('votes').delete().neq('id', '00000000-0000-0000-0000-000000000000');
  const { error: d } = await db.from('device_tracking').delete().neq('id', '00000000-0000-0000-0000-000000000000');
  if (v || d) return NextResponse.json({ error: 'Reset failed' }, { status: 500 });
  return NextResponse.json({ success: true });
}

// PATCH /api/admin - update config
export async function PATCH(request: NextRequest) {
  const session = await getAdminSession();
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const { key, value } = await request.json();
  const allowed = ['voting_force_closed', 'voting_force_open', 'max_votes_per_device', 'vote_cooldown_seconds'];
  if (!allowed.includes(key)) return NextResponse.json({ error: 'Invalid config key' }, { status: 400 });

  const db = getServiceClient();
  await db.from('app_config').update({ value, updated_at: new Date().toISOString() }).eq('key', key);
  return NextResponse.json({ success: true });
}
