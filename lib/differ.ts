import type { ListingSnapshot } from './scraper';

export type Severity = 'high' | 'medium' | 'low';

export interface Change {
  asin: string;
  field: string;
  changeType: string;
  oldValue: string;
  newValue: string;
  severity: Severity;
}

export function detectChanges(prev: ListingSnapshot, curr: ListingSnapshot): Change[] {
  const changes: Change[] = [];
  const asin = curr.asin;

  // Main image
  if (prev.mainImage && curr.mainImage && prev.mainImage !== curr.mainImage) {
    changes.push({
      asin,
      field: 'Main Image',
      changeType: 'image_change',
      oldValue: prev.mainImage,
      newValue: curr.mainImage,
      severity: 'high',
    });
  }

  // Title
  if (prev.title !== curr.title) {
    changes.push({
      asin,
      field: 'Title',
      changeType: 'title_change',
      oldValue: prev.title,
      newValue: curr.title,
      severity: 'high',
    });
  }

  // Bullets
  const prevBullets = (prev.bullets || []).join('||');
  const currBullets = (curr.bullets || []).join('||');
  if (prevBullets !== currBullets) {
    changes.push({
      asin,
      field: 'Bullet Points',
      changeType: 'bullets_change',
      oldValue: prevBullets,
      newValue: currBullets,
      severity: 'high',
    });
  }

  // Price
  if (prev.price !== curr.price) {
    const prevNum = parsePrice(prev.price);
    const currNum = parsePrice(curr.price);
    const drop = prevNum > 0 ? (prevNum - currNum) / prevNum : 0;
    changes.push({
      asin,
      field: 'Price',
      changeType: 'price_change',
      oldValue: prev.price,
      newValue: curr.price,
      severity: drop > 0.15 ? 'high' : 'medium',
    });
  }

  // BSR
  if (prev.bsr && curr.bsr && prev.bsr !== curr.bsr) {
    const improved = curr.bsr < prev.bsr;
    changes.push({
      asin,
      field: 'Best Seller Rank',
      changeType: 'bsr_change',
      oldValue: `#${prev.bsr.toLocaleString()}`,
      newValue: `#${curr.bsr.toLocaleString()}`,
      severity: improved && curr.bsr < 1000 ? 'high' : 'medium',
    });
  }

  // Rating
  if (prev.rating && curr.rating && prev.rating !== curr.rating) {
    const dropped = curr.rating < prev.rating;
    changes.push({
      asin,
      field: 'Rating',
      changeType: 'rating_change',
      oldValue: `${prev.rating}★`,
      newValue: `${curr.rating}★`,
      severity: dropped && prev.rating - curr.rating > 0.2 ? 'high' : 'low',
    });
  }

  return changes;
}

function parsePrice(price: string): number {
  return parseFloat(price.replace(/[^0-9.]/g, '')) || 0;
}

// Simulated change for demo
export function getSimulatedChange(asin: string): Change {
  return {
    asin,
    field: 'Main Image',
    changeType: 'image_change',
    oldValue: 'White background product-only shot',
    newValue: 'Lifestyle photo: product in use, outdoor setting, high energy',
    severity: 'high',
  };
}
