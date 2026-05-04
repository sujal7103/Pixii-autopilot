'use client';

import { formatDistanceToNow } from 'date-fns';
import { AlertTriangle, TrendingDown, Image, FileText, DollarSign } from 'lucide-react';
import { clsx } from 'clsx';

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
  'Main Image': <Image className="w-4 h-4" />,
  'Bullet Points': <FileText className="w-4 h-4" />,
  'Title': <FileText className="w-4 h-4" />,
  'Price': <DollarSign className="w-4 h-4" />,
  'Best Seller Rank': <TrendingDown className="w-4 h-4" />,
};

export function ChangeCard({ change, isSelected, onClick }: ChangeCardProps) {
  const severityStyles = {
    high: 'border-red-500/60 bg-red-500/5',
    medium: 'border-yellow-500/60 bg-yellow-500/5',
    low: 'border-blue-500/60 bg-blue-500/5',
  };

  const severityBadge = {
    high: 'bg-red-500/20 text-red-400 border border-red-500/30',
    medium: 'bg-yellow-500/20 text-yellow-400 border border-yellow-500/30',
    low: 'bg-blue-500/20 text-blue-400 border border-blue-500/30',
  };

  const severity = (change.severity as keyof typeof severityStyles) || 'medium';

  return (
    <button
      onClick={onClick}
      className={clsx(
        'w-full text-left p-4 rounded-xl border transition-all duration-200 cursor-pointer',
        severityStyles[severity],
        isSelected && 'ring-2 ring-violet-500/50 border-violet-500/60',
        'hover:border-violet-500/40'
      )}
    >
      <div className="flex items-start justify-between gap-2 mb-2">
        <div className="flex items-center gap-2">
          <span className="text-violet-400">
            {FIELD_ICONS[change.field] || <AlertTriangle className="w-4 h-4" />}
          </span>
          <span className="font-semibold text-white text-sm">{change.field} Changed</span>
        </div>
        <span className={clsx('text-xs px-2 py-0.5 rounded-full font-medium capitalize', severityBadge[severity])}>
          {severity}
        </span>
      </div>

      <p className="text-xs text-gray-400 font-mono mb-1">
        ASIN: <span className="text-gray-300">{change.asin}</span>
      </p>

      <div className="mt-2 space-y-1">
        {change.field !== 'Main Image' && (
          <>
            <p className="text-xs text-gray-500 line-through truncate">{change.old_value?.slice(0, 60)}</p>
            <p className="text-xs text-green-400 truncate">{change.new_value?.slice(0, 60)}</p>
          </>
        )}
        {change.field === 'Main Image' && (
          <p className="text-xs text-orange-400">Competitor updated their hero image</p>
        )}
      </div>

      <p className="text-xs text-gray-600 mt-2">
        {formatDistanceToNow(new Date(change.detected_at), { addSuffix: true })}
      </p>
    </button>
  );
}
