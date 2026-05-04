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
      className="flex items-center gap-2 px-4 py-2 bg-orange-500/10 hover:bg-orange-500/20 border border-orange-500/30 text-orange-400 hover:text-orange-300 rounded-xl text-sm font-medium transition-all disabled:opacity-50 disabled:cursor-not-allowed"
    >
      {loading ? (
        <Loader2 className="w-4 h-4 animate-spin" />
      ) : (
        <Zap className="w-4 h-4" />
      )}
      {done ? 'Change Injected!' : loading ? 'Simulating...' : 'Simulate Competitor Change'}
    </button>
  );
}
