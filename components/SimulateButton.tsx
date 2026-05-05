'use client';

import { useState } from 'react';
import { Zap, Loader2 } from 'lucide-react';

interface SimulateButtonProps {
  dashboardId: string;
  onSimulated: () => void;
}

export function SimulateButton({ dashboardId, onSimulated }: SimulateButtonProps) {
  const [loading, setLoading] = useState(false);
  const [done, setDone] = useState(false);

  const handleSimulate = async () => {
    setLoading(true);
    try {
      await fetch('/api/simulate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ dashboardId }),
      });
      setDone(true);
      onSimulated();
      setTimeout(() => setDone(false), 3000);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <button
      onClick={handleSimulate}
      disabled={loading}
      className="flex items-center gap-1.5"
      style={{
        height: '28px',
        padding: '0 12px',
        background: done ? 'var(--status-info-muted)' : 'var(--bg-raised)',
        border: `1px solid ${done ? 'rgba(103,150,230,0.4)' : 'var(--border-default)'}`,
        borderRadius: '4px',
        color: done ? 'var(--status-info)' : 'var(--text-secondary)',
        fontSize: '12px',
        fontWeight: 500,
        fontFamily: 'var(--font-ui)',
        cursor: loading ? 'not-allowed' : 'pointer',
        opacity: loading ? 0.6 : 1,
        transition: 'background-color 120ms ease, border-color 120ms ease, color 120ms ease',
      }}
      onMouseEnter={e => {
        if (!loading && !done) {
          (e.currentTarget as HTMLButtonElement).style.background = 'var(--bg-hover)';
          (e.currentTarget as HTMLButtonElement).style.color = 'var(--text-primary)';
        }
      }}
      onMouseLeave={e => {
        if (!loading && !done) {
          (e.currentTarget as HTMLButtonElement).style.background = 'var(--bg-raised)';
          (e.currentTarget as HTMLButtonElement).style.color = 'var(--text-secondary)';
        }
      }}
    >
      {loading ? (
        <Loader2 className="w-3.5 h-3.5 animate-spin" />
      ) : (
        <Zap className="w-3.5 h-3.5" />
      )}
      {done ? 'Injected!' : loading ? 'Simulating...' : 'Simulate change'}
    </button>
  );
}
