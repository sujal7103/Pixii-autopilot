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
      <div
        className="min-h-screen flex items-center justify-center flex-col gap-3"
        style={{ background: 'var(--bg-base)' }}
      >
        <div
          className="w-8 h-8 rounded-full border-2"
          style={{
            borderColor: 'var(--border-default)',
            borderTopColor: 'var(--text-secondary)',
            animation: 'spin 0.7s linear infinite',
          }}
        />
        <p style={{ fontSize: '13px', color: 'var(--text-tertiary)' }}>Scanning listings...</p>
      </div>
    );
  }

  if (!data) {
    return (
      <div className="min-h-screen flex items-center justify-center" style={{ background: 'var(--bg-base)' }}>
        <p style={{ fontSize: '13px', color: 'var(--text-tertiary)' }}>Dashboard not found</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col" style={{ background: 'var(--bg-base)' }}>
      {/* Titlebar */}
      <nav
        className="flex items-center justify-between flex-shrink-0"
        style={{
          height: '52px',
          padding: '0 20px',
          borderBottom: '1px solid var(--border-default)',
          boxSizing: 'border-box',
        }}
      >
        <div className="flex items-center gap-3">
          <div
            className="w-6 h-6 rounded-[4px] flex items-center justify-center"
            style={{ background: '#7c3aed' }}
          >
            <Zap className="w-3.5 h-3.5 text-white fill-white" />
          </div>
          <span style={{ fontWeight: 600, color: 'var(--text-primary)', fontSize: '13px' }}>
            Pixii Autopilot
          </span>
          <span style={{ color: 'var(--border-strong)' }}>·</span>
          <span style={{ fontSize: '12px', color: 'var(--text-tertiary)', fontFamily: 'var(--font-mono)' }}>
            {data.dashboard.asin}
          </span>
        </div>

        <div className="flex items-center gap-2">
          {data.dashboard.last_scanned_at && (
            <div
              className="flex items-center gap-1"
              style={{ fontSize: '11px', color: 'var(--text-ghost)', fontFamily: 'var(--font-mono)' }}
            >
              <Clock className="w-3 h-3" />
              {formatDistanceToNow(new Date(data.dashboard.last_scanned_at), { addSuffix: true })}
            </div>
          )}

          <SimulateButton dashboardId={id} onSimulated={fetchData} />

          <button
            onClick={handleScan}
            disabled={scanning}
            className="flex items-center gap-1.5"
            style={{
              height: '28px',
              padding: '0 12px',
              background: 'var(--bg-raised)',
              border: '1px solid var(--border-default)',
              borderRadius: '4px',
              color: 'var(--text-secondary)',
              fontSize: '12px',
              fontWeight: 500,
              fontFamily: 'var(--font-ui)',
              cursor: scanning ? 'not-allowed' : 'pointer',
              opacity: scanning ? 0.5 : 1,
              transition: 'background-color 120ms ease',
            }}
            onMouseEnter={e => {
              if (!scanning) (e.currentTarget as HTMLButtonElement).style.background = 'var(--bg-hover)';
            }}
            onMouseLeave={e => {
              if (!scanning) (e.currentTarget as HTMLButtonElement).style.background = 'var(--bg-raised)';
            }}
          >
            <RefreshCw className={`w-3.5 h-3.5 ${scanning ? 'animate-spin' : ''}`} />
            {scanning ? 'Scanning...' : 'Scan now'}
          </button>
        </div>
      </nav>

      {/* Body */}
      <div className="flex-1 flex overflow-hidden">
        {/* Left panel — listing + alerts */}
        <div
          className="flex flex-col overflow-hidden flex-shrink-0"
          style={{ width: '300px', borderRight: '1px solid var(--border-default)' }}
        >
          {/* Own listing */}
          <div className="p-4" style={{ borderBottom: '1px solid var(--border-subtle)' }}>
            <ListingPreview snapshot={data.ownSnapshot} />
          </div>

          {/* Alerts feed */}
          <div className="flex-1 overflow-y-auto">
            <div
              className="flex items-center justify-between px-4 py-3"
              style={{ borderBottom: '1px solid var(--border-subtle)' }}
            >
              <span
                style={{
                  fontSize: '10px',
                  fontWeight: 700,
                  textTransform: 'uppercase',
                  letterSpacing: '0.08em',
                  color: 'var(--text-ghost)',
                }}
              >
                Competitor alerts
              </span>
              {data.changes.length > 0 && (
                <span
                  style={{
                    fontSize: '10px',
                    fontWeight: 700,
                    color: 'var(--status-error)',
                    background: 'var(--status-error-muted)',
                    border: '1px solid rgba(244,71,71,0.3)',
                    borderRadius: '9999px',
                    padding: '1px 8px',
                    letterSpacing: '0.04em',
                  }}
                >
                  {data.changes.length}
                </span>
              )}
            </div>

            {data.changes.length === 0 ? (
              <div className="flex flex-col items-center justify-center text-center p-8 gap-2">
                <Moon className="w-6 h-6" style={{ color: 'var(--border-strong)' }} />
                <p style={{ fontSize: '13px', color: 'var(--text-tertiary)' }}>No changes detected yet</p>
                <p style={{ fontSize: '11px', color: 'var(--text-ghost)' }}>Hit "Simulate change" to see a demo</p>
              </div>
            ) : (
              <div className="p-3 space-y-2">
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
        <div className="flex-1 overflow-y-auto p-6">
          <div style={{ maxWidth: '640px', margin: '0 auto' }}>
            {selectedChange ? (
              <>
                <div className="mb-5">
                  <h2
                    style={{ fontSize: '20px', fontWeight: 700, color: 'var(--text-primary)', marginBottom: '4px', letterSpacing: '-0.01em' }}
                  >
                    Competitor changed their {selectedChange.field.toLowerCase()}
                  </h2>
                  <p style={{ fontSize: '12px', color: 'var(--text-tertiary)', fontFamily: 'var(--font-mono)' }}>
                    {selectedChange.asin}
                    {' · '}
                    {formatDistanceToNow(new Date(selectedChange.detected_at), { addSuffix: true })}
                  </p>
                </div>

                {/* Change diff */}
                {selectedChange.field !== 'Main Image' && (
                  <div
                    className="mb-4 p-4 space-y-2"
                    style={{
                      background: 'var(--bg-raised)',
                      border: '1px solid var(--border-default)',
                      borderRadius: '6px',
                    }}
                  >
                    <p
                      style={{
                        fontSize: '10px',
                        fontWeight: 700,
                        textTransform: 'uppercase',
                        letterSpacing: '0.08em',
                        color: 'var(--text-ghost)',
                        marginBottom: '10px',
                      }}
                    >
                      What changed
                    </p>
                    <div
                      className="p-3"
                      style={{
                        background: 'var(--status-error-muted)',
                        border: '1px solid rgba(244,71,71,0.2)',
                        borderRadius: '4px',
                      }}
                    >
                      <p style={{ fontSize: '10px', color: 'var(--text-ghost)', marginBottom: '2px' }}>Before</p>
                      <p style={{ fontSize: '12px', color: 'var(--text-secondary)', textDecoration: 'line-through' }}>
                        {selectedChange.old_value}
                      </p>
                    </div>
                    <div
                      className="p-3"
                      style={{
                        background: 'var(--status-info-muted)',
                        border: '1px solid rgba(103,150,230,0.2)',
                        borderRadius: '4px',
                      }}
                    >
                      <p style={{ fontSize: '10px', color: 'var(--text-ghost)', marginBottom: '2px' }}>After</p>
                      <p style={{ fontSize: '12px', color: 'var(--status-info)' }}>
                        {selectedChange.new_value}
                      </p>
                    </div>
                  </div>
                )}

                {selectedChange.field === 'Main Image' && (
                  <div
                    className="mb-4 p-4"
                    style={{
                      background: 'var(--status-warning-muted)',
                      border: '1px solid rgba(205,151,49,0.3)',
                      borderRadius: '6px',
                    }}
                  >
                    <p
                      style={{
                        fontSize: '10px',
                        fontWeight: 700,
                        textTransform: 'uppercase',
                        letterSpacing: '0.08em',
                        color: 'var(--status-warning)',
                        marginBottom: '6px',
                      }}
                    >
                      Image update detected
                    </p>
                    <p style={{ fontSize: '13px', color: 'var(--text-secondary)' }}>
                      Competitor swapped their main product image.
                      {selectedChange.new_value?.includes('lifestyle') && ' New image appears to be a lifestyle shot.'}
                    </p>
                  </div>
                )}

                <BriefPanel change={selectedChange} />
              </>
            ) : (
              <div className="flex flex-col items-center justify-center text-center pt-24 gap-3">
                <div
                  className="w-12 h-12 rounded-[6px] flex items-center justify-center"
                  style={{ background: 'var(--bg-raised)', border: '1px solid var(--border-default)' }}
                >
                  <Zap className="w-5 h-5" style={{ color: 'var(--text-tertiary)' }} />
                </div>
                <h3 style={{ fontSize: '16px', fontWeight: 600, color: 'var(--text-primary)' }}>
                  Your Autopilot is live
                </h3>
                <p style={{ fontSize: '13px', color: 'var(--text-tertiary)', maxWidth: '280px', lineHeight: 1.6 }}>
                  Listings are scanned every night. When a competitor makes a move, you'll see the brief here.
                </p>
                <p style={{ fontSize: '11px', color: 'var(--text-ghost)', fontFamily: 'var(--font-mono)' }}>
                  Use "Simulate change" to preview
                </p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
