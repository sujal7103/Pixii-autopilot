import { Star, BarChart2, Users } from 'lucide-react';

interface ListingPreviewProps {
  snapshot: {
    asin: string;
    title: string;
    bullets: string[];
    price: string;
    bsr: number | null;
    rating: number | null;
    review_count: number | null;
    main_image: string;
  } | null;
}

export function ListingPreview({ snapshot }: ListingPreviewProps) {
  if (!snapshot) {
    return (
      <div
        style={{
          background: 'var(--bg-raised)',
          border: '1px solid var(--border-default)',
          borderRadius: '6px',
          padding: '12px',
        }}
      >
        <div style={{ height: '12px', background: 'var(--border-default)', borderRadius: '3px', width: '70%', marginBottom: '8px' }} />
        <div style={{ height: '10px', background: 'var(--border-subtle)', borderRadius: '3px', width: '45%' }} />
      </div>
    );
  }

  return (
    <div
      style={{
        background: 'var(--bg-raised)',
        border: '1px solid var(--border-default)',
        borderRadius: '6px',
        overflow: 'hidden',
      }}
    >
      {/* Header */}
      <div
        className="flex items-center px-4"
        style={{ height: '32px', borderBottom: '1px solid var(--border-subtle)' }}
      >
        <span style={{ fontSize: '11px', color: 'var(--text-tertiary)', fontFamily: 'var(--font-mono)', textTransform: 'uppercase', letterSpacing: '0.06em' }}>
          Your listing · {snapshot.asin}
        </span>
      </div>

      <div className="p-4">
        <div className="flex gap-3">
          {snapshot.main_image && (
            <div
              className="flex-shrink-0"
              style={{
                width: '64px',
                height: '64px',
                borderRadius: '4px',
                overflow: 'hidden',
                background: 'var(--bg-input)',
                border: '1px solid var(--border-subtle)',
              }}
            >
              <img
                src={snapshot.main_image}
                alt={snapshot.title}
                className="w-full h-full object-contain"
              />
            </div>
          )}
          <div className="flex-1 min-w-0">
            <p
              className="line-clamp-2"
              style={{ fontSize: '13px', fontWeight: 500, color: 'var(--text-primary)', lineHeight: 1.4, marginBottom: '4px' }}
            >
              {snapshot.title}
            </p>
            <p style={{ fontSize: '15px', fontWeight: 700, color: 'var(--text-primary)', fontFamily: 'var(--font-mono)' }}>
              {snapshot.price}
            </p>
          </div>
        </div>

        {/* Stats */}
        <div
          className="flex gap-4 mt-3 pt-3"
          style={{ borderTop: '1px solid var(--border-subtle)' }}
        >
          {snapshot.rating && (
            <div className="flex items-center gap-1">
              <Star className="w-3 h-3" style={{ color: '#CD9731', fill: '#CD9731' }} />
              <span style={{ fontSize: '12px', fontWeight: 500, color: 'var(--text-primary)', fontFamily: 'var(--font-mono)' }}>
                {snapshot.rating}
              </span>
            </div>
          )}
          {snapshot.review_count && (
            <div className="flex items-center gap-1">
              <Users className="w-3 h-3" style={{ color: 'var(--text-tertiary)' }} />
              <span style={{ fontSize: '12px', color: 'var(--text-tertiary)', fontFamily: 'var(--font-mono)' }}>
                {snapshot.review_count.toLocaleString()}
              </span>
            </div>
          )}
          {snapshot.bsr && (
            <div className="flex items-center gap-1">
              <BarChart2 className="w-3 h-3" style={{ color: 'var(--status-info)' }} />
              <span style={{ fontSize: '12px', color: 'var(--status-info)', fontFamily: 'var(--font-mono)' }}>
                #{snapshot.bsr.toLocaleString()}
              </span>
            </div>
          )}
        </div>

        {/* Bullets */}
        {snapshot.bullets?.length > 0 && (
          <ul className="mt-3 space-y-1">
            {snapshot.bullets.slice(0, 3).map((b, i) => (
              <li
                key={i}
                className="flex gap-2"
                style={{ fontSize: '11px', color: 'var(--text-tertiary)' }}
              >
                <span style={{ color: 'var(--border-strong)', marginTop: '2px', flexShrink: 0 }}>–</span>
                <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{b}</span>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
