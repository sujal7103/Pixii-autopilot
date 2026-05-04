import * as cheerio from 'cheerio';

export interface ListingSnapshot {
  asin: string;
  title: string;
  bullets: string[];
  price: string;
  bsr: number | null;
  rating: number | null;
  reviewCount: number | null;
  mainImage: string;
}

const MOCK_LISTINGS: Record<string, ListingSnapshot> = {
  default: {
    asin: 'B0DEMO1234',
    title: 'Premium Whey Protein Powder — Chocolate Fudge, 5lb',
    bullets: [
      '25g protein per serving with complete amino acid profile',
      'Cold-processed whey isolate for maximum absorption',
      'Only 2g sugar, 130 calories per serving',
      'Mixes instantly with no clumping or gritty texture',
      'Third-party tested for banned substances',
    ],
    price: '$54.99',
    bsr: 1247,
    rating: 4.6,
    reviewCount: 8342,
    mainImage: 'https://via.placeholder.com/500x500/1a1a2e/7C3AED?text=Product',
  },
};

export async function scrapeAmazonListing(asin: string): Promise<ListingSnapshot> {
  const apiKey = process.env.SCRAPER_API_KEY;

  if (!apiKey) {
    return getMockListing(asin);
  }

  try {
    const url = `http://api.scraperapi.com?api_key=${apiKey}&url=${encodeURIComponent(`https://www.amazon.com/dp/${asin}`)}&render=true`;
    const res = await fetch(url, { signal: AbortSignal.timeout(30000) });

    if (!res.ok) throw new Error(`ScraperAPI responded ${res.status}`);

    const html = await res.text();
    return parseAmazonHTML(asin, html);
  } catch {
    console.warn(`[scraper] Falling back to mock for ${asin}`);
    return getMockListing(asin);
  }
}

function parseAmazonHTML(asin: string, html: string): ListingSnapshot {
  const $ = cheerio.load(html);

  const title = $('#productTitle').text().trim() || `Product ${asin}`;

  const bullets: string[] = [];
  $('#feature-bullets li span.a-list-item').each((_, el) => {
    const text = $(el).text().trim();
    if (text && bullets.length < 5) bullets.push(text);
  });

  const price =
    $('span.a-price-whole').first().text().trim() ||
    $('#priceblock_ourprice').text().trim() ||
    '$0.00';

  const bsrText = $('#SalesRank').text() || $('li:contains("Best Sellers Rank")').text();
  const bsrMatch = bsrText.match(/#([\d,]+)/);
  const bsr = bsrMatch ? parseInt(bsrMatch[1].replace(/,/g, '')) : null;

  const ratingText = $('span[data-hook="rating-out-of-text"]').text();
  const ratingMatch = ratingText.match(/([\d.]+)/);
  const rating = ratingMatch ? parseFloat(ratingMatch[1]) : null;

  const reviewText = $('span[data-hook="total-review-count"]').text();
  const reviewMatch = reviewText.match(/([\d,]+)/);
  const reviewCount = reviewMatch ? parseInt(reviewMatch[1].replace(/,/g, '')) : null;

  const mainImage =
    $('#landingImage').attr('src') ||
    $('#imgTagWrapperId img').attr('src') ||
    '';

  return { asin, title, bullets, price, bsr, rating, reviewCount, mainImage };
}

function getMockListing(asin: string): ListingSnapshot {
  const base = MOCK_LISTINGS.default;
  return {
    ...base,
    asin,
    title: `${base.title} (${asin})`,
    bsr: Math.floor(Math.random() * 5000) + 500,
    reviewCount: Math.floor(Math.random() * 10000) + 1000,
  };
}
