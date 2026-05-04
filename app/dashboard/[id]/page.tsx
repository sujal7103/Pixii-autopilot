'use client';

import { useState, useEffect, useCallback } from 'react';
import { useParams } from 'next/navigation';
import { RefreshCw, Zap, Moon, Clock } from 'lucide-react';
import { ChangeCard } from '@/components/ChangeCard';
import { BriefPanel } from '@/components/BriefPanel';
import { ListingPreview } from '@/components/ListingPreview';
import { SimulateButton } from '@/components/SimulateButton';
import { formatDistanceToNow } from 'date-fns';

interface DashboardData {
  dashboard: {
    id: string;
    asin: string;
    email: string;
    competitor_asins: string[];
    last_scanned_at: string;
  };
  ownSnapshot: {
    asin: string;
    title: string;
    bullets: string[];
    price: string;
    bsr: number | null;
    rating: number | null;
    review_count: number | null;
    main_image: string;
  } | null;
  changes: Array<{
    id: number;
    asin: string;
    field: string;
    change_type: string;
    old_value: string;
    new_value: string;
    severity: string;
    detected_at: string;
    brief_text?: string;
    pixii_prompt?: string;
  }>;
}

export default function DashboardPage() {
  const { id } = useParams<{ id: string }>();
  const [data, setData] = useState<DashboardData | null>(null);
  const [selectedChangeId, setSelectedChangeId] = useState<number | null>(null);
  const [scanning, setScanning] = useState(false);
  const [loading, setLoading] = useState(true);

  const fetchData = useCallback(async () => {
    try {
      const res = await fetch(`/api/dashboard?id=${id}`);
      if (res.ok) {
        const json = await res.json();
        setData(json);
        if (!selectedChangeId && json.changes.length > 0) {
          setSelectedChangeId(json.changes[0].id);
        }
      }
    } finally {
      setLoading(false);
    }
  }, [id, selectedChangeId]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const handleScan = async () => {
    setScanning(true);
    try {
      await fetch('/api/scan', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ dashboardId: id }),
      });
      await fetchData();
    } finally {
      setScanning(false);
    }
  };

  const selectedChange = data?.changes.find(c => c.id === selectedChangeId) || null;

  if (loading) {
    return (
      <div className="min-h-screen bg-[#0d0d1a] flex items-center justify-center">
        <div className="flex flex-col items-center gap-4">
          <div className="w-10 h-10 border-2 border-violet-500/30 border-t-violet-500 rounded-full animate-spin" />
          <p className="text-gray-400 text-sm">Scanning listings...</p>
        </div>
      </div>
    );
  }

  if (!data) {
    return (
      <div className="min-h-screen bg-[#0d0d1a] flex items-center justify-center">
        <p className="text-gray-400">Dashboard not found</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#0d0d1a] flex flex-col">
      {/* Nav */}
      <nav className="flex items-center justify-between px-6 py-4 border-b border-white/5 flex-shrink-0">
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2">
            <div className="w-7 h-7 bg-violet-600 rounded-lg flex items-center justify-center">
              <Zap className="w-4 h-4 text-white fill-white" />
            </div>
            <span className="font-bold text-white tracking-tight">Pixii Autopilot</span>
          </div>
          <span className="text-gray-600">·</span>
          <span className="text-sm text-gray-400 font-mono">{data.dashboard.asin}</span>
        </div>

        <div className="flex items-center gap-3">
          {data.dashboard.last_scanned_at && (
            <div className="flex items-center gap-1.5 text-xs text-gray-500">
              <Clock className="w-3 h-3" />
              Scanned {formatDistanceToNow(new Date(data.dashboard.last_scanned_at), { addSuffix: true })}
            </div>
          )}

          <SimulateButton dashboardId={id} onSimulated={fetchData} />

          <button
            onClick={handleScan}
            disabled={scanning}
            className="flex items-center gap-2 px-3 py-2 bg-white/5 hover:bg-white/10 border border-white/10 text-gray-300 rounded-xl text-sm transition-all disabled:opacity-50"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${scanning ? 'animate-spin' : ''}`} />
            {scanning ? 'Scanning...' : 'Scan Now'}
          </button>
        </div>
      </nav>

      {/* Main */}
      <div className="flex-1 flex gap-0 overflow-hidden">
        {/* Left sidebar — listing + changes */}
        <div className="w-80 flex-shrink-0 border-r border-white/5 flex flex-col overflow-hidden">
          {/* Own listing */}
          <div className="p-4 border-b border-white/5">
            <ListingPreview snapshot={data.ownSnapshot} />
          </div>

          {/* Changes feed */}
          <div className="flex-1 overflow-y-auto">
            <div className="px-4 py-3 flex items-center justify-between">
              <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider">
                Competitor Alerts
              </p>
              {data.changes.length > 0 && (
                <span className="text-xs bg-red-500/20 text-red-400 border border-red-500/20 px-2 py-0.5 rounded-full">
                  {data.changes.length} new
                </span>
              )}
            </div>

            {data.changes.length === 0 ? (
              <div className="px-4 py-8 text-center">
                <Moon className="w-8 h-8 text-gray-700 mx-auto mb-3" />
                <p className="text-sm text-gray-500 mb-1">No changes detected yet</p>
                <p className="text-xs text-gray-600">Hit "Simulate" to see a demo alert</p>
              </div>
            ) : (
              <div className="px-4 pb-4 space-y-2">
                {data.changes.map(change => (
                  <ChangeCard
                    key={change.id}
                    change={change}
                    isSelected={selectedChangeId === change.id}
                    onClick={() => setSelectedChangeId(change.id)}
                  />
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Right — brief panel */}
        <div className="flex-1 p-6 overflow-y-auto">
          <div className="max-w-2xl mx-auto">
            {selectedChange ? (
              <>
                <div className="mb-6">
                  <h2 className="text-xl font-bold text-white mb-1">
                    Competitor changed their {selectedChange.field.toLowerCase()}
                  </h2>
                  <p className="text-sm text-gray-400">
                    ASIN <span className="font-mono text-gray-300">{selectedChange.asin}</span>
                    {' · '}
                    {formatDistanceToNow(new Date(selectedChange.detected_at), { addSuffix: true })}
                  </p>
                </div>

                {/* Change diff */}
                {selectedChange.field !== 'Main Image' && (
                  <div className="bg-[#1a1a2e] border border-white/10 rounded-2xl p-5 mb-4">
                    <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-3">What Changed</p>
                    <div className="space-y-2">
                      <div className="bg-red-500/5 border border-red-500/20 rounded-lg px-3 py-2">
                        <p className="text-xs text-gray-500 mb-1">Before</p>
                        <p className="text-sm text-gray-300 line-through">{selectedChange.old_value}</p>
                      </div>
                      <div className="bg-green-500/5 border border-green-500/20 rounded-lg px-3 py-2">
                        <p className="text-xs text-gray-500 mb-1">After</p>
                        <p className="text-sm text-green-300">{selectedChange.new_value}</p>
                      </div>
                    </div>
                  </div>
                )}

                {selectedChange.field === 'Main Image' && (
                  <div className="bg-orange-500/5 border border-orange-500/20 rounded-2xl p-5 mb-4">
                    <p className="text-xs font-semibold text-orange-400 uppercase tracking-wider mb-2">Image Update Detected</p>
                    <p className="text-sm text-gray-300">
                      Competitor swapped their main product image.
                      {selectedChange.new_value?.includes('lifestyle') && ' New image appears to be a lifestyle shot.'}
                    </p>
                  </div>
                )}

                <BriefPanel change={selectedChange} />
              </>
            ) : (
              <div className="h-full flex flex-col items-center justify-center text-center pt-20">
                <div className="w-16 h-16 bg-violet-500/10 rounded-2xl flex items-center justify-center mb-4">
                  <Zap className="w-8 h-8 text-violet-400" />
                </div>
                <h3 className="text-lg font-semibold text-white mb-2">Your Autopilot is live</h3>
                <p className="text-gray-400 text-sm max-w-xs leading-relaxed">
                  Listings are scanned every night. When a competitor makes a move, you'll get an instant Pixii brief here.
                </p>
                <p className="text-xs text-gray-600 mt-4">
                  Use "Simulate Competitor Change" to see a demo
                </p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
