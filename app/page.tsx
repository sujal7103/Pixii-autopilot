'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Zap, Moon, Bell, ArrowRight, Plus, X } from 'lucide-react';

export default function Home() {
  const router = useRouter();
  const [asin, setAsin] = useState('');
  const [email, setEmail] = useState('');
  const [competitors, setCompetitors] = useState<string[]>(['']);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const addCompetitor = () => {
    if (competitors.length < 5) setCompetitors([...competitors, '']);
  };

  const updateCompetitor = (i: number, val: string) => {
    const next = [...competitors];
    next[i] = val;
    setCompetitors(next);
  };

  const removeCompetitor = (i: number) => {
    setCompetitors(competitors.filter((_, idx) => idx !== i));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!asin || !email) return;

    setLoading(true);
    setError('');

    try {
      const competitorAsins = competitors.filter(Boolean);
      const res = await fetch('/api/init', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ asin: asin.trim(), email, competitorAsins }),
      });

      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error || 'Failed to create dashboard');
      }

      const { id } = await res.json();
      router.push(`/dashboard/${id}`);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Something went wrong');
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#0d0d1a] flex flex-col">
      {/* Nav */}
      <nav className="flex items-center justify-between px-8 py-5 border-b border-white/5">
        <div className="flex items-center gap-2">
          <div className="w-7 h-7 bg-violet-600 rounded-lg flex items-center justify-center">
            <Zap className="w-4 h-4 text-white fill-white" />
          </div>
          <span className="font-bold text-white text-lg tracking-tight">Pixii Autopilot</span>
        </div>
        <div className="flex items-center gap-1.5 text-xs text-gray-400">
          <div className="w-2 h-2 bg-green-400 rounded-full animate-pulse" />
          Nightly scans active
        </div>
      </nav>

      {/* Hero */}
      <div className="flex-1 flex flex-col items-center justify-center px-4 py-20">
        <div className="max-w-2xl w-full text-center mb-12">
          <div className="inline-flex items-center gap-2 px-3 py-1.5 bg-violet-500/10 border border-violet-500/20 rounded-full text-xs text-violet-400 mb-6">
            <Moon className="w-3 h-3" />
            Updated every night · Powered by Claude AI
          </div>

          <h1 className="text-5xl font-bold text-white leading-tight mb-4">
            Know when your
            <span className="text-violet-400"> competitors</span>
            <br />change their listings
          </h1>

          <p className="text-lg text-gray-400 leading-relaxed mb-2">
            Pixii Autopilot monitors Amazon listings nightly and fires when a competitor
            changes their images, bullets, or price.
          </p>
          <p className="text-base text-gray-500">
            You get an instant Pixii creative brief — ready to respond before they outrank you.
          </p>
        </div>

        {/* How it works row */}
        <div className="flex items-center gap-4 mb-12 text-sm">
          {[
            { icon: '🔍', label: 'Monitor nightly' },
            { icon: '⚡', label: 'Detect changes' },
            { icon: '✨', label: 'Generate brief' },
            { icon: '🎨', label: 'Create in Pixii' },
          ].map((step, i) => (
            <div key={i} className="flex items-center gap-3">
              <div className="flex items-center gap-2 text-gray-400">
                <span>{step.icon}</span>
                <span>{step.label}</span>
              </div>
              {i < 3 && <ArrowRight className="w-3.5 h-3.5 text-gray-600" />}
            </div>
          ))}
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="w-full max-w-lg space-y-4">
          <div className="bg-[#1a1a2e] border border-white/10 rounded-2xl p-6 space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-1.5">
                Your ASIN
              </label>
              <input
                type="text"
                value={asin}
                onChange={e => setAsin(e.target.value)}
                placeholder="B0XXXXXXXXX"
                required
                className="w-full bg-black/30 border border-white/10 rounded-xl px-4 py-3 text-white placeholder-gray-600 text-sm focus:outline-none focus:border-violet-500/50 focus:ring-1 focus:ring-violet-500/20 font-mono"
              />
            </div>

            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="text-sm font-medium text-gray-300">
                  Competitor ASINs <span className="text-gray-500">(up to 5)</span>
                </label>
                {competitors.length < 5 && (
                  <button
                    type="button"
                    onClick={addCompetitor}
                    className="text-xs text-violet-400 hover:text-violet-300 flex items-center gap-1"
                  >
                    <Plus className="w-3 h-3" /> Add
                  </button>
                )}
              </div>
              <div className="space-y-2">
                {competitors.map((comp, i) => (
                  <div key={i} className="flex gap-2">
                    <input
                      type="text"
                      value={comp}
                      onChange={e => updateCompetitor(i, e.target.value)}
                      placeholder={`B0YYYYY${i + 1}XX`}
                      className="flex-1 bg-black/30 border border-white/10 rounded-xl px-4 py-2.5 text-white placeholder-gray-600 text-sm focus:outline-none focus:border-violet-500/50 font-mono"
                    />
                    {competitors.length > 1 && (
                      <button
                        type="button"
                        onClick={() => removeCompetitor(i)}
                        className="text-gray-600 hover:text-red-400 transition-colors p-2"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                ))}
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-300 mb-1.5">
                <Bell className="w-3.5 h-3.5 inline mr-1.5 text-violet-400" />
                Alert email
              </label>
              <input
                type="email"
                value={email}
                onChange={e => setEmail(e.target.value)}
                placeholder="you@brand.com"
                required
                className="w-full bg-black/30 border border-white/10 rounded-xl px-4 py-3 text-white placeholder-gray-600 text-sm focus:outline-none focus:border-violet-500/50 focus:ring-1 focus:ring-violet-500/20"
              />
            </div>

            {error && (
              <p className="text-sm text-red-400 bg-red-500/10 border border-red-500/20 rounded-lg px-3 py-2">
                {error}
              </p>
            )}

            <button
              type="submit"
              disabled={loading || !asin || !email}
              className="w-full bg-violet-600 hover:bg-violet-500 disabled:opacity-50 disabled:cursor-not-allowed text-white font-semibold py-3.5 rounded-xl flex items-center justify-center gap-2 transition-colors text-sm"
            >
              {loading ? (
                <>
                  <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  Scanning listings...
                </>
              ) : (
                <>
                  Start Monitoring
                  <ArrowRight className="w-4 h-4" />
                </>
              )}
            </button>
          </div>

          <p className="text-center text-xs text-gray-600">
            Scans run nightly at 2 AM UTC · No credit card required
          </p>
        </form>
      </div>
    </div>
  );
}
