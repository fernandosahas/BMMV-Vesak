import { Suspense } from 'react';
import { supabase } from '@/lib/supabase';
import { VotingApp } from '@/components/voting/VotingApp';
import { FloatingParticles } from '@/components/ui/FloatingParticles';

async function getLanterns() {
  const { data } = await supabase.from('vote_counts').select('*').order('vote_count', { ascending: false });
  return data || [];
}

async function getConfig() {
  const { data } = await supabase.from('app_config').select('*');
  return Object.fromEntries((data || []).map(c => [c.key, c.value]));
}

export default async function Home() {
  const [lanterns, config] = await Promise.all([getLanterns(), getConfig()]);

  return (
    <>
      <FloatingParticles count={25} />
      <main className="relative z-10 min-h-screen">
        <Suspense fallback={
          <div className="flex items-center justify-center min-h-screen">
            <div className="text-gold-400 font-display text-xl animate-pulse">🏮 Loading…</div>
          </div>
        }>
          <VotingApp initialLanterns={lanterns} initialConfig={config} />
        </Suspense>
      </main>
    </>
  );
}
