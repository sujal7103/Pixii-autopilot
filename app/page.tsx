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
    <div className="min-h-screen flex flex-col" style={{ background: 'var(--bg-base)' }}>
      {/* Nav */}
      <nav
        className="flex items-center justify-between px-8 py-4 flex-shrink-0"
        style={{ borderBottom: '1px solid var(--border-default)', height: '52px', boxSizing: 'border-box' }}
      >
        <div className="flex items-center gap-2">
          <div
            className="w-6 h-6 rounded-[4px] flex items-center justify-center"
            style={{ background: '#7c3aed' }}
          >
            <Zap className="w-3.5 h-3.5 text-white fill-white" />
          </div>
          <span className="font-semibold text-white text-sm tracking-tight">Pixii Autopilot</span>
        </div>
        <div className="flex items-center gap-1.5" style={{ fontSize: '11px', color: 'var(--text-tertiary)' }}>
          <span
            className="inline-block w-1.5 h-1.5 rounded-full"
            style={{ background: '#4ade80', animation: 'pulse 2s cubic-bezier(0.4, 0, 0.6, 1) infinite' }}
          />
          Nightly scans active
        </div>
      </nav>

      {/* Hero */}
      <div className="flex-1 flex flex-col items-center justify-center px-4 py-16">
        <div className="max-w-xl w-full text-center mb-10">
          <div
            className="inline-flex items-center gap-2 px-3 py-1 rounded-[9999px] mb-6"
            style={{
              background: 'var(--accent-highlight-muted)',
              border: '1px solid rgba(0,112,243,0.2)',
              fontSize: '11px',
              color: 'var(--accent-highlight)',
              letterSpacing: '0.04em',
            }}
          >
            <Moon className="w-3 h-3" />
            UPDATED EVERY NIGHT · POWERED BY GEMINI AI
          </div>

          <h1
            className="font-bold text-white leading-tight mb-4"
            style={{ fontSize: '40px', letterSpacing: '-0.02em' }}
          >
            Know when your{' '}
            <span style={{ color: 'var(--text-secondary)' }}>competitors</span>
            <br />change their listings
          </h1>

          <p style={{ fontSize: '15px', color: 'var(--text-secondary)', lineHeight: 1.6, marginBottom: '8px' }}>
            Pixii Autopilot monitors Amazon listings nightly and fires when a competitor
            changes their images, bullets, or price.
          </p>
          <p style={{ fontSize: '13px', color: 'var(--text-tertiary)' }}>
            You get an instant Pixii creative brief — ready to respond before they outrank you.
          </p>
        </div>

        {/* How it works */}
        <div className="flex items-center gap-3 mb-10" style={{ fontSize: '12px', color: 'var(--text-tertiary)' }}>
          {[
            { icon: '⬡', label: 'Monitor nightly' },
            { icon: '⬡', label: 'Detect changes' },
            { icon: '⬡', label: 'Generate brief' },
            { icon: '⬡', label: 'Create in Pixii' },
          ].map((step, i) => (
            <div key={i} className="flex items-center gap-3">
              <span>{step.label}</span>
              {i < 3 && <ArrowRight className="w-3 h-3" style={{ color: 'var(--border-strong)' }} />}
            </div>
          ))}
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="w-full max-w-md space-y-3">
          <div
            className="space-y-4 p-5"
            style={{
              background: 'var(--bg-raised)',
              border: '1px solid var(--border-strong)',
              borderRadius: '6px',
            }}
          >
            <div>
              <label
                className="block font-medium mb-1.5"
                style={{ fontSize: '12px', color: 'var(--text-secondary)' }}
              >
                Your ASIN
              </label>
              <input
                type="text"
                value={asin}
                onChange={e => setAsin(e.target.value)}
                placeholder="B0XXXXXXXXX"
                required
                style={{
                  width: '100%',
                  height: '32px',
                  background: 'var(--bg-input)',
                  border: '1px solid var(--border-strong)',
                  borderRadius: '4px',
                  padding: '0 12px',
                  color: 'var(--text-primary)',
                  fontSize: '13px',
                  fontFamily: 'var(--font-mono)',
                  outline: 'none',
                  transition: 'border-color 120ms ease',
                }}
                onFocus={e => (e.target.style.borderColor = 'var(--border-focus)')}
                onBlur={e => (e.target.style.borderColor = 'var(--border-strong)')}
              />
            </div>

            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label
                  className="font-medium"
                  style={{ fontSize: '12px', color: 'var(--text-secondary)' }}
                >
                  Competitor ASINs{' '}
                  <span style={{ color: 'var(--text-tertiary)' }}>(up to 5)</span>
                </label>
                {competitors.length < 5 && (
                  <button
                    type="button"
                    onClick={addCompetitor}
                    className="flex items-center gap-1"
                    style={{
                      fontSize: '11px',
                      color: 'var(--accent-highlight)',
                      background: 'none',
                      border: 0,
                      cursor: 'pointer',
                      padding: 0,
                    }}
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
                      style={{
                        flex: 1,
                        height: '32px',
                        background: 'var(--bg-input)',
                        border: '1px solid var(--border-strong)',
                        borderRadius: '4px',
                        padding: '0 12px',
                        color: 'var(--text-primary)',
                        fontSize: '13px',
                        fontFamily: 'var(--font-mono)',
                        outline: 'none',
                        transition: 'border-color 120ms ease',
                      }}
                      onFocus={e => (e.target.style.borderColor = 'var(--border-focus)')}
                      onBlur={e => (e.target.style.borderColor = 'var(--border-strong)')}
                    />
                    {competitors.length > 1 && (
                      <button
                        type="button"
                        onClick={() => removeCompetitor(i)}
                        style={{
                          background: 'none',
                          border: 0,
                          cursor: 'pointer',
                          color: 'var(--text-ghost)',
                          padding: '0 6px',
                          transition: 'color 120ms ease',
                        }}
                        onMouseEnter={e => ((e.target as HTMLElement).style.color = 'var(--status-error)')}
                        onMouseLeave={e => ((e.target as HTMLElement).style.color = 'var(--text-ghost)')}
                      >
                        <X className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                ))}
              </div>
            </div>

            <div>
              <label
                className="flex items-center gap-1.5 font-medium mb-1.5"
                style={{ fontSize: '12px', color: 'var(--text-secondary)' }}
              >
                <Bell className="w-3 h-3" style={{ color: 'var(--accent-highlight)' }} />
                Alert email
              </label>
              <input
                type="email"
                value={email}
                onChange={e => setEmail(e.target.value)}
                placeholder="you@brand.com"
                required
                style={{
                  width: '100%',
                  height: '32px',
                  background: 'var(--bg-input)',
                  border: '1px solid var(--border-strong)',
                  borderRadius: '4px',
                  padding: '0 12px',
                  color: 'var(--text-primary)',
                  fontSize: '13px',
                  outline: 'none',
                  transition: 'border-color 120ms ease',
                }}
                onFocus={e => (e.target.style.borderColor = 'var(--border-focus)')}
                onBlur={e => (e.target.style.borderColor = 'var(--border-strong)')}
              />
            </div>

            {error && (
              <div
                className="px-3 py-2 text-sm"
                style={{
                  background: 'var(--status-error-muted)',
                  border: '1px solid rgba(244,71,71,0.3)',
                  borderRadius: '4px',
                  color: 'var(--status-error)',
                  fontSize: '12px',
                }}
              >
                {error}
              </div>
            )}

            <button
              type="submit"
              disabled={loading || !asin || !email}
              className="w-full flex items-center justify-center gap-2 font-semibold"
              style={{
                height: '36px',
                background: loading || !asin || !email ? '#1e1e1e' : 'var(--accent-primary)',
                color: loading || !asin || !email ? 'var(--text-ghost)' : '#000',
                border: 0,
                borderRadius: '4px',
                fontSize: '13px',
                cursor: loading || !asin || !email ? 'not-allowed' : 'pointer',
                transition: 'background-color 120ms ease',
              }}
              onMouseEnter={e => {
                if (!loading && asin && email)
                  (e.currentTarget as HTMLButtonElement).style.background = 'var(--accent-primary-hover)';
              }}
              onMouseLeave={e => {
                if (!loading && asin && email)
                  (e.currentTarget as HTMLButtonElement).style.background = 'var(--accent-primary)';
              }}
            >
              {loading ? (
                <>
                  <div
                    className="w-3.5 h-3.5 rounded-full border-2"
                    style={{ borderColor: 'rgba(0,0,0,0.3)', borderTopColor: '#000', animation: 'spin 0.6s linear infinite' }}
                  />
                  Scanning listings...
                </>
              ) : (
                <>
                  Start Monitoring
                  <ArrowRight className="w-3.5 h-3.5" />
                </>
              )}
            </button>
          </div>

          <p className="text-center" style={{ fontSize: '11px', color: 'var(--text-ghost)' }}>
            Scans run nightly at 2 AM UTC · No credit card required
          </p>
        </form>
      </div>
    </div>
  );
}
