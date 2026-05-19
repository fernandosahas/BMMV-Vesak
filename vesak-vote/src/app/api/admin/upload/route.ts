import { NextRequest, NextResponse } from 'next/server';
import { getAdminSession } from '@/lib/auth';
import { getServiceClient } from '@/lib/supabase';

export async function POST(request: NextRequest) {
  const session = await getAdminSession();
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const formData = await request.formData();
  const file = formData.get('file') as File | null;
  const lanternId = formData.get('lanternId') as string | null;

  if (!file || !lanternId) return NextResponse.json({ error: 'Missing file or lanternId' }, { status: 400 });
  if (!file.type.startsWith('image/')) return NextResponse.json({ error: 'File must be an image' }, { status: 400 });
  if (file.size > 5 * 1024 * 1024) return NextResponse.json({ error: 'Image must be under 5MB' }, { status: 400 });

  const db = getServiceClient();
  const ext = file.name.split('.').pop() || 'jpg';
  const path = `lanterns/${lanternId}.${ext}`;
  const bytes = await file.arrayBuffer();

  const { error: uploadError } = await db.storage.from('lantern-images').upload(path, bytes, {
    contentType: file.type,
    upsert: true,
  });

  if (uploadError) return NextResponse.json({ error: uploadError.message }, { status: 500 });

  const { data: { publicUrl } } = db.storage.from('lantern-images').getPublicUrl(path);
  await db.from('lanterns').update({ image_url: publicUrl }).eq('id', lanternId);

  return NextResponse.json({ url: publicUrl });
}
