import { NextRequest, NextResponse } from 'next/server';
import { getServiceClient, supabase } from '@/lib/supabase';
import { getAdminSession } from '@/lib/auth';

export async function GET() {
  const { data, error } = await supabase
    .from('vote_counts')
    .select('*')
    .order('vote_count', { ascending: false });

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ lanterns: data });
}

export async function PATCH(request: NextRequest) {
  const session = await getAdminSession();
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const { id, ...updates } = await request.json();
  if (!id) return NextResponse.json({ error: 'Missing ID' }, { status: 400 });

  const allowedFields = ['title', 'team_name', 'description', 'image_url', 'is_active'];
  const sanitized: Record<string, unknown> = {};
  for (const key of allowedFields) {
    if (key in updates) sanitized[key] = updates[key];
  }

  const db = getServiceClient();
  const { data, error } = await db.from('lanterns').update(sanitized).eq('id', id).select().single();
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ lantern: data });
}
