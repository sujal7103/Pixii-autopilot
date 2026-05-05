'use client';

import { formatDistanceToNow } from 'date-fns';
import { AlertTriangle, TrendingDown, Image, FileText, DollarSign } from 'lucide-react';

interface ChangeCardProps {
  change: {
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
  };
  isSelected: boolean;
  onClick: () => void;
}

const FIELD_ICONS: Record<string, React.ReactNode> = {
  'Main Image': <Image className="w-3.5 h-3.5" />,
  'Bullet Points': <FileText className="w-3.5 h-3.5" />,
  'Title': <FileText className="w-3.5 h-3.5" />,
  'Price': <DollarSign className="w-3.5 h-3.5" />,
  'Best Seller Rank': <TrendingDown className="w-3.5 h-3.5" />,
};

const SEVERITY_CONFIG = {
  high: {
    dot: 'var(--status-error)',
    border: 'rgba(244,71,71,0.35)',
    bg: 'var(--status-error-muted)',
    label: 'var(--status-error)',
  },
  medium: {
    dot: 'var(--status-warning)',
    border: 'rgba(205,151,49,0.35)',
    bg: 'var(--status-warning-muted)',
    label: 'var(--status-warning)',
  },
  low: {
    dot: 'var(--status-info)',
    border: 'rgba(103,150,230,0.35)',
    bg: 'var(--status-info-muted)',
    label: 'var(--status-info)',
  },
};

export function ChangeCard({ change, isSelected, onClick }: ChangeCardProps) {
  const severity = (change.severity as keyof typeof SEVERITY_CONFIG) || 'medium';
  const cfg = SEVERITY_CONFIG[severity];

  return (
    <button
      onClick={onClick}
      style={{
        width: '100%',
        textAlign: 'left',
        background: isSelected ? cfg.bg : 'var(--bg-raised)',
        borderTop: `1px solid ${isSelected ? cfg.border : 'var(--border-default)'}`,
        borderRight: `1px solid ${isSelected ? cfg.border : 'var(--border-default)'}`,
        borderBottom: `1px solid ${isSelected ? cfg.border : 'var(--border-default)'}`,
        borderLeft: `3px solid ${cfg.dot}`,
        borderRadius: '6px',
        padding: '12px',
        cursor: 'pointer',
        fontFamily: 'var(--font-ui)',
        color: 'var(--text-primary)',
        transition: 'background-color 120ms ease',
        display: 'block',
      }}
      onMouseEnter={e => { if (!isSelected) (e.currentTarget as HTMLButtonElement).style.background = 'var(--bg-hover)'; }}
      onMouseLeave={e => { if (!isSelected) (e.currentTarget as HTMLButtonElement).style.background = 'var(--bg-raised)'; }}
    >
      {/* Header row */}
      <div className="flex items-center justify-between gap-2 mb-2">
        <div className="flex items-center gap-2">
          <span style={{ color: cfg.dot }}>
            {FIELD_ICONS[change.field] || <AlertTriangle className="w-3.5 h-3.5" />}
          </span>
          <span style={{ fontSize: '13px', fontWeight: 600, color: 'var(--text-primary)' }}>
            {change.field} changed
          </span>
        </div>
        <span
          style={{
            fontSize: '10px',
            fontWeight: 600,
            textTransform: 'uppercase',
            letterSpacing: '0.06em',
            color: cfg.label,
            background: cfg.bg,
            border: `1px solid ${cfg.border}`,
            borderRadius: '3px',
            padding: '1px 6px',
          }}
        >
          {severity}
        </span>
      </div>

      {/* ASIN */}
      <p style={{ fontSize: '11px', color: 'var(--text-tertiary)', fontFamily: 'var(--font-mono)', marginBottom: '6px' }}>
        {change.asin}
      </p>

      {/* Change preview */}
      <div style={{ marginBottom: '6px' }}>
        {change.field !== 'Main Image' ? (
          <>
            <p style={{ fontSize: '11px', color: 'var(--text-ghost)', textDecoration: 'line-through', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
              {change.old_value?.slice(0, 70)}
            </p>
            <p style={{ fontSize: '11px', color: 'var(--text-secondary)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
              {change.new_value?.slice(0, 70)}
            </p>
          </>
        ) : (
          <p style={{ fontSize: '11px', color: 'var(--status-warning)' }}>Competitor updated their hero image</p>
        )}
      </div>

      {/* Timestamp */}
      <p style={{ fontSize: '10px', color: 'var(--text-ghost)', fontFamily: 'var(--font-mono)' }}>
        {formatDistanceToNow(new Date(change.detected_at), { addSuffix: true })}
      </p>
    </button>
  );
}
