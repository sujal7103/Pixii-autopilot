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
      <div className="bg-[#1a1a2e] border border-white/10 rounded-2xl p-6 animate-pulse">
        <div className="h-4 bg-white/10 rounded w-3/4 mb-3" />
        <div className="h-3 bg-white/5 rounded w-1/2" />
      </div>
    );
  }

  return (
    <div className="bg-[#1a1a2e] border border-white/10 rounded-2xl overflow-hidden">
      <div className="border-b border-white/5 px-5 py-3">
        <p className="text-xs text-gray-500 font-mono">Your Listing · {snapshot.asin}</p>
      </div>

      <div className="p-5">
        <div className="flex gap-4">
          {snapshot.main_image && (
            <div className="w-20 h-20 rounded-lg overflow-hidden bg-white/5 flex-shrink-0">
              <img
                src={snapshot.main_image}
                alt={snapshot.title}
                className="w-full h-full object-contain"
              />
            </div>
          )}
          <div className="flex-1 min-w-0">
            <p className="text-sm font-medium text-white leading-snug line-clamp-2 mb-2">
              {snapshot.title}
            </p>
            <p className="text-lg font-bold text-white">{snapshot.price}</p>
          </div>
        </div>

        {/* Stats row */}
        <div className="flex gap-4 mt-4 pt-4 border-t border-white/5">
          {snapshot.rating && (
            <div className="flex items-center gap-1.5">
              <Star className="w-3.5 h-3.5 text-yellow-400 fill-yellow-400" />
              <span className="text-sm font-medium text-white">{snapshot.rating}</span>
            </div>
          )}
          {snapshot.review_count && (
            <div className="flex items-center gap-1.5">
              <Users className="w-3.5 h-3.5 text-gray-400" />
              <span className="text-sm text-gray-400">{snapshot.review_count.toLocaleString()}</span>
            </div>
          )}
          {snapshot.bsr && (
            <div className="flex items-center gap-1.5">
              <BarChart2 className="w-3.5 h-3.5 text-violet-400" />
              <span className="text-sm text-violet-400">#{snapshot.bsr.toLocaleString()} BSR</span>
            </div>
          )}
        </div>

        {/* Bullets */}
        {snapshot.bullets?.length > 0 && (
          <ul className="mt-4 space-y-1.5">
            {snapshot.bullets.slice(0, 3).map((b, i) => (
              <li key={i} className="flex gap-2 text-xs text-gray-400">
                <span className="text-violet-500 mt-0.5">•</span>
                <span className="line-clamp-1">{b}</span>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
