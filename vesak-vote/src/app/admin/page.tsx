'use client';
import { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { LogIn, RefreshCw, Download, XCircle, CheckCircle, Edit2, Upload, X, Save, BarChart3, Users, Vote, Settings } from 'lucide-react';
import toast from 'react-hot-toast';
import Image from 'next/image';
import { LanternIllustration } from '@/components/ui/LanternIllustration';

interface VoteCount {
  id: string; number: number; title: string; team_name: string;
  description: string; image_url: string | null; vote_count: number; rank: number;
}

interface AnalyticsData {
  voteCounts: VoteCount[];
  totalVotes: number;
  devices: { device_id: string; total_votes: number; is_blocked: boolean }[];
  configs: Record<string, string>;
}

export default function AdminPage() {
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [loginLoading, setLoginLoading] = useState(false);
  const [data, setData] = useState<AnalyticsData | null>(null);
  const [activeSection, setActiveSection] = useState<'overview' | 'lanterns' | 'settings'>('overview');
  const [editingLantern, setEditingLantern] = useState<VoteCount | null>(null);
  const [editForm, setEditForm] = useState({ title: '', team_name: '', description: '', image_url: '' });
  const [uploadingId, setUploadingId] = useState<string | null>(null);

  const fetchData = useCallback(async () => {
    const res = await fetch('/api/admin');
    if (res.status === 401) { setIsLoggedIn(false); return; }
    if (res.ok) {
      const json = await res.json();
      setData(json);
    }
  }, []);

  useEffect(() => {
    if (isLoggedIn) fetchData();
  }, [isLoggedIn, fetchData]);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoginLoading(true);
    try {
      const res = await fetch('/api/admin', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username, password }),
      });
      if (res.ok) {
        setIsLoggedIn(true);
        toast.success('Welcome, ' + username);
      } else {
        toast.error('Invalid credentials');
      }
    } finally {
      setLoginLoading(false);
    }
  };

  const handleReset = async () => {
    if (!confirm('Reset ALL votes? This cannot be undone!')) return;
    const res = await fetch('/api/admin', { method: 'DELETE' });
    if (res.ok) { toast.success('Votes reset'); fetchData(); }
    else toast.error('Reset failed');
  };

  const handleExport = () => { window.open('/api/admin?action=export', '_blank'); };

  const handleConfigToggle = async (key: string, currentValue: string) => {
    const newVal = currentValue === 'true' ? 'false' : 'true';
    const res = await fetch('/api/admin', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ key, value: newVal }),
    });
    if (res.ok) { toast.success('Updated'); fetchData(); }
  };

  const startEditLantern = (lantern: VoteCount) => {
    setEditingLantern(lantern);
    setEditForm({ title: lantern.title, team_name: lantern.team_name, description: lantern.description, image_url: lantern.image_url || '' });
  };

  const saveEditLantern = async () => {
    if (!editingLantern) return;
    const res = await fetch('/api/lanterns', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id: editingLantern.id, ...editForm }),
    });
    if (res.ok) { toast.success('Saved'); setEditingLantern(null); fetchData(); }
    else toast.error('Save failed');
  };

  const handleImageUpload = async (lanternId: string, file: File) => {
    setUploadingId(lanternId);
    const fd = new FormData();
    fd.append('file', file);
    fd.append('lanternId', lanternId);
    const res = await fetch('/api/admin/upload', { method: 'POST', body: fd });
    setUploadingId(null);
    if (res.ok) { toast.success('Image uploaded'); fetchData(); }
    else toast.error('Upload failed');
  };

  if (!isLoggedIn) {
    return (
      <div className="min-h-screen flex items-center justify-center p-4">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
          className="w-full max-w-sm glass-card rounded-2xl p-8 glow-gold"
        >
          <div className="text-center mb-8">
            <div className="text-4xl mb-3">🏮</div>
            <h1 className="font-display text-gold-300 text-xl font-semibold">Admin Panel</h1>
            <p className="text-gold-600 text-sm font-body mt-1">Vesak Lantern Competition 2026</p>
          </div>
          <form onSubmit={handleLogin} className="space-y-4">
            <input
              type="text" value={username} onChange={e => setUsername(e.target.value)}
              placeholder="Username" required
              className="w-full bg-vesak-deep border border-vesak-border rounded-xl px-4 py-3 text-gold-200 font-body text-sm placeholder-gold-700 focus:outline-none focus:border-gold-600 transition-colors"
            />
            <input
              type="password" value={password} onChange={e => setPassword(e.target.value)}
              placeholder="Password" required
              className="w-full bg-vesak-deep border border-vesak-border rounded-xl px-4 py-3 text-gold-200 font-body text-sm placeholder-gold-700 focus:outline-none focus:border-gold-600 transition-colors"
            />
            <button type="submit" disabled={loginLoading}
              className="w-full bg-gradient-to-r from-gold-600 to-amber-500 text-vesak-bg py-3 rounded-xl font-display font-semibold text-sm uppercase tracking-wider hover:from-gold-500 hover:to-amber-400 transition-all disabled:opacity-50 flex items-center justify-center gap-2"
            >
              {loginLoading ? <span className="w-4 h-4 border-2 border-vesak-bg/30 border-t-vesak-bg rounded-full animate-spin" /> : <LogIn size={16} />}
              Sign In
            </button>
          </form>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="min-h-screen p-4 sm:p-6">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="font-display text-gold-300 text-xl font-semibold">Admin Dashboard</h1>
          <p className="text-gold-600 text-xs font-body">Vesak Lantern Competition 2026</p>
        </div>
        <div className="flex gap-2">
          <button onClick={fetchData} className="p-2 text-gold-500 hover:text-gold-300 transition-colors" title="Refresh">
            <RefreshCw size={16} />
          </button>
          <button onClick={handleExport} className="flex items-center gap-1.5 bg-vesak-card border border-vesak-border text-gold-400 px-3 py-1.5 rounded-lg text-xs font-body hover:border-gold-600 transition-colors">
            <Download size={12} /> Export CSV
          </button>
          <button onClick={handleReset} className="flex items-center gap-1.5 bg-rose-900/20 border border-rose-500/30 text-rose-400 px-3 py-1.5 rounded-lg text-xs font-body hover:bg-rose-900/30 transition-colors">
            <RefreshCw size={12} /> Reset Votes
          </button>
        </div>
      </div>

      {/* Stats */}
      {data && (
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-6">
          {[
            { label: 'Total Votes', value: data.totalVotes, icon: Vote },
            { label: 'Lanterns', value: data.voteCounts?.length || 0, icon: BarChart3 },
            { label: 'Devices', value: data.devices?.length || 0, icon: Users },
            { label: 'Voting', value: data.configs?.voting_force_closed === 'true' ? 'CLOSED' : 'AUTO', icon: Settings },
          ].map(({ label, value, icon: Icon }) => (
            <div key={label} className="glass-card rounded-xl p-4 text-center">
              <Icon size={16} className="text-gold-500 mx-auto mb-1" />
              <div className="font-display text-gold-200 text-xl font-bold">{value}</div>
              <div className="text-gold-600 text-xs font-body">{label}</div>
            </div>
          ))}
        </div>
      )}

      {/* Nav */}
      <div className="flex gap-1 p-1 bg-vesak-card/50 border border-vesak-border/50 rounded-xl mb-6 max-w-xs">
        {(['overview', 'lanterns', 'settings'] as const).map(s => (
          <button key={s} onClick={() => setActiveSection(s)}
            className={`flex-1 py-1.5 px-2 rounded-lg font-display text-xs uppercase tracking-wider transition-all
              ${activeSection === s ? 'bg-gold-600/20 text-gold-300' : 'text-gold-600 hover:text-gold-400'}`}
          >
            {s}
          </button>
        ))}
      </div>

      {/* Overview */}
      {activeSection === 'overview' && data && (
        <div className="space-y-2">
          <h2 className="font-display text-gold-400 text-sm uppercase tracking-wider mb-4">Vote Counts</h2>
          {[...(data.voteCounts || [])].sort((a, b) => b.vote_count - a.vote_count).map((l, i) => (
            <div key={l.id} className="flex items-center gap-3 glass-card rounded-xl p-3">
              <span className="font-display text-gold-600 text-sm w-4">{i + 1}</span>
              <div className="w-8 h-10 rounded-lg overflow-hidden bg-vesak-deep/50 shrink-0">
                {l.image_url ? <Image src={l.image_url} alt={l.title} width={32} height={40} className="object-cover w-full h-full" /> : <LanternIllustration number={l.number} />}
              </div>
              <div className="flex-1 min-w-0">
                <p className="font-display text-gold-200 text-xs truncate">{l.title}</p>
                <p className="text-gold-600 text-xs">{l.team_name}</p>
              </div>
              <div className="font-display text-amber-400 text-sm font-bold">{l.vote_count}</div>
            </div>
          ))}
        </div>
      )}

      {/* Lanterns Editor */}
      {activeSection === 'lanterns' && data && (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {(data.voteCounts || []).sort((a, b) => a.number - b.number).map(l => (
            <div key={l.id} className="glass-card rounded-xl p-4 space-y-3">
              <div className="flex items-start gap-3">
                <div className="w-12 h-16 rounded-lg overflow-hidden bg-vesak-deep/50 shrink-0 relative group">
                  {l.image_url ? <Image src={l.image_url} alt={l.title} fill className="object-cover" /> : <LanternIllustration number={l.number} />}
                  <label className="absolute inset-0 cursor-pointer flex items-center justify-center bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity rounded-lg">
                    <Upload size={14} className="text-white" />
                    <input type="file" accept="image/*" className="hidden"
                      onChange={e => e.target.files?.[0] && handleImageUpload(l.id, e.target.files[0])}
                    />
                  </label>
                  {uploadingId === l.id && <div className="absolute inset-0 bg-black/60 flex items-center justify-center rounded-lg"><div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" /></div>}
                </div>
                <div className="flex-1">
                  <p className="font-display text-gold-200 text-xs font-semibold">#{l.number} — {l.title}</p>
                  <p className="text-gold-600 text-xs">{l.team_name}</p>
                  <p className="text-amber-400 text-xs mt-1">{l.vote_count} votes</p>
                </div>
                <button onClick={() => startEditLantern(l)} className="p-1 text-gold-600 hover:text-gold-300 transition-colors">
                  <Edit2 size={14} />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Settings */}
      {activeSection === 'settings' && data && (
        <div className="space-y-4 max-w-md">
          <h2 className="font-display text-gold-400 text-sm uppercase tracking-wider">Voting Control</h2>
          {[
            { key: 'voting_force_closed', label: 'Force Close Voting', desc: 'Override to close voting early' },
            { key: 'voting_force_open', label: 'Force Open Voting', desc: 'Override time window to open now' },
          ].map(({ key, label, desc }) => (
            <div key={key} className="glass-card rounded-xl p-4 flex items-center gap-4">
              <div className="flex-1">
                <p className="font-display text-gold-300 text-sm">{label}</p>
                <p className="text-gold-600 text-xs">{desc}</p>
              </div>
              <button onClick={() => handleConfigToggle(key, data.configs[key] || 'false')}
                className={`w-12 h-6 rounded-full transition-colors relative ${data.configs[key] === 'true' ? 'bg-gold-500' : 'bg-vesak-border'}`}
              >
                <div className={`absolute top-0.5 w-5 h-5 bg-white rounded-full transition-transform shadow-sm ${data.configs[key] === 'true' ? 'translate-x-6' : 'translate-x-0.5'}`} />
              </button>
            </div>
          ))}
        </div>
      )}

      {/* Edit modal */}
      <AnimatePresence>
        {editingLantern && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/70 z-50 flex items-center justify-center p-4"
            onClick={e => e.target === e.currentTarget && setEditingLantern(null)}
          >
            <motion.div initial={{ scale: 0.9, y: 20 }} animate={{ scale: 1, y: 0 }} exit={{ scale: 0.9, y: 20 }}
              className="glass-card rounded-2xl p-6 w-full max-w-md space-y-4"
            >
              <div className="flex items-center justify-between">
                <h3 className="font-display text-gold-300 font-semibold">Edit Lantern #{editingLantern.number}</h3>
                <button onClick={() => setEditingLantern(null)} className="text-gold-600 hover:text-gold-300"><X size={18} /></button>
              </div>
              {(['title', 'team_name'] as const).map(field => (
                <input key={field} value={editForm[field]} onChange={e => setEditForm(p => ({ ...p, [field]: e.target.value }))}
                  placeholder={field.replace('_', ' ')}
                  className="w-full bg-vesak-deep border border-vesak-border rounded-xl px-4 py-2.5 text-gold-200 text-sm placeholder-gold-700 focus:outline-none focus:border-gold-600"
                />
              ))}
              <textarea value={editForm.description} onChange={e => setEditForm(p => ({ ...p, description: e.target.value }))}
                placeholder="Description" rows={3}
                className="w-full bg-vesak-deep border border-vesak-border rounded-xl px-4 py-2.5 text-gold-200 text-sm placeholder-gold-700 focus:outline-none focus:border-gold-600 resize-none"
              />
              <div className="flex gap-2 justify-end">
                <button onClick={() => setEditingLantern(null)} className="px-4 py-2 text-gold-600 text-sm hover:text-gold-300">Cancel</button>
                <button onClick={saveEditLantern} className="flex items-center gap-1.5 bg-gold-600/20 border border-gold-600/30 text-gold-300 px-4 py-2 rounded-xl text-sm font-display hover:bg-gold-600/30 transition-colors">
                  <Save size={14} /> Save
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
