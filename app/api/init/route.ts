import { NextRequest, NextResponse } from 'next/server';
import { getDB, initDB } from '@/lib/db';
import { scrapeAmazonListing } from '@/lib/scraper';
import { detectChanges } from '@/lib/differ';
import { generateBrief } from '@/lib/claude';
import { randomUUID } from 'crypto';

export async function POST(req: NextRequest) {
  try {
    const { asin, competitorAsins, email } = await req.json();

    if (!asin || !email) {
      return NextResponse.json({ error: 'asin and email are required' }, { status: 400 });
    }

    await initDB();
    const db = getDB();

    const id = randomUUID();

    await db`
      INSERT INTO dashboards (id, asin, email, competitor_asins)
      VALUES (${id}, ${asin}, ${email}, ${competitorAsins || []})
    `;

    const ownListing = await scrapeAmazonListing(asin);
    await db`
      INSERT INTO snapshots (dashboard_id, asin, is_own, title, bullets, price, bsr, rating, review_count, main_image)
      VALUES (
        ${id}, ${ownListing.asin}, true,
        ${ownListing.title}, ${ownListing.bullets},
        ${ownListing.price}, ${ownListing.bsr}, ${ownListing.rating},
        ${ownListing.reviewCount}, ${ownListing.mainImage}
      )
    `;

    const allCompetitors: string[] = competitorAsins || [];
    for (const compAsin of allCompetitors.slice(0, 5)) {
      const listing = await scrapeAmazonListing(compAsin);

      const prevSnaps = await db`
        SELECT * FROM snapshots
        WHERE dashboard_id = ${id} AND asin = ${compAsin}
        ORDER BY scanned_at DESC LIMIT 1
      `;
      const prevSnap = prevSnaps[0];

      await db`
        INSERT INTO snapshots (dashboard_id, asin, is_own, title, bullets, price, bsr, rating, review_count, main_image)
        VALUES (
          ${id}, ${listing.asin}, false,
          ${listing.title}, ${listing.bullets},
          ${listing.price}, ${listing.bsr}, ${listing.rating},
          ${listing.reviewCount}, ${listing.mainImage}
        )
      `;

      if (prevSnap) {
        const changes = detectChanges(
          {
            asin: prevSnap.asin, title: prevSnap.title, bullets: prevSnap.bullets,
            price: prevSnap.price, bsr: prevSnap.bsr, rating: prevSnap.rating,
            reviewCount: prevSnap.review_count, mainImage: prevSnap.main_image,
          },
          listing
        );
        for (const change of changes) {
          const changeRows = await db`
            INSERT INTO changes (dashboard_id, asin, change_type, field, old_value, new_value, severity)
            VALUES (${id}, ${change.asin}, ${change.changeType}, ${change.field}, ${change.oldValue}, ${change.newValue}, ${change.severity})
            RETURNING id
          `;
          const brief = await generateBrief(change, ownListing);
          await db`
            INSERT INTO briefs (dashboard_id, change_id, brief_text, pixii_prompt)
            VALUES (${id}, ${changeRows[0].id}, ${brief.briefText}, ${brief.pixiiPrompt})
          `;
        }
      }
    }

    await db`UPDATE dashboards SET last_scanned_at = NOW() WHERE id = ${id}`;

    return NextResponse.json({ id });
  } catch (err) {
    console.error('[api/init]', err);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
