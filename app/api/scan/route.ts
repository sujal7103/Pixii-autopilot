import { NextRequest, NextResponse } from 'next/server';
import { getDB } from '@/lib/db';
import { scrapeAmazonListing } from '@/lib/scraper';
import { detectChanges } from '@/lib/differ';
import { generateBrief } from '@/lib/claude';
import { sendChangeAlert, type ChangeWithBrief } from '@/lib/email';

export async function POST(req: NextRequest) {
  try {
    const { dashboardId } = await req.json();
    const db = getDB();

    const dashboards = await db`SELECT * FROM dashboards WHERE id = ${dashboardId}`;
    if (!dashboards[0]) {
      return NextResponse.json({ error: 'Dashboard not found' }, { status: 404 });
    }
    const dashboard = dashboards[0];

    const ownListing = await scrapeAmazonListing(dashboard.asin);
    await db`
      INSERT INTO snapshots (dashboard_id, asin, is_own, title, bullets, price, bsr, rating, review_count, main_image)
      VALUES (${dashboardId}, ${ownListing.asin}, true, ${ownListing.title}, ${ownListing.bullets}, ${ownListing.price}, ${ownListing.bsr}, ${ownListing.rating}, ${ownListing.reviewCount}, ${ownListing.mainImage})
    `;

    let newChanges = 0;
    const alertItems: ChangeWithBrief[] = [];

    for (const compAsin of (dashboard.competitor_asins || []).slice(0, 5)) {
      const prevSnaps = await db`
        SELECT * FROM snapshots WHERE dashboard_id = ${dashboardId} AND asin = ${compAsin}
        ORDER BY scanned_at DESC LIMIT 1
      `;

      const listing = await scrapeAmazonListing(compAsin);
      await db`
        INSERT INTO snapshots (dashboard_id, asin, is_own, title, bullets, price, bsr, rating, review_count, main_image)
        VALUES (${dashboardId}, ${listing.asin}, false, ${listing.title}, ${listing.bullets}, ${listing.price}, ${listing.bsr}, ${listing.rating}, ${listing.reviewCount}, ${listing.mainImage})
      `;

      if (prevSnaps[0]) {
        const prev = prevSnaps[0];
        const changes = detectChanges(
          {
            asin: prev.asin, title: prev.title, bullets: prev.bullets,
            price: prev.price, bsr: prev.bsr, rating: prev.rating,
            reviewCount: prev.review_count, mainImage: prev.main_image,
          },
          listing
        );
        for (const change of changes) {
          const changeRows = await db`
            INSERT INTO changes (dashboard_id, asin, change_type, field, old_value, new_value, severity)
            VALUES (${dashboardId}, ${change.asin}, ${change.changeType}, ${change.field}, ${change.oldValue}, ${change.newValue}, ${change.severity})
            RETURNING id
          `;
          const brief = await generateBrief(change, ownListing);
          await db`
            INSERT INTO briefs (dashboard_id, change_id, brief_text, pixii_prompt)
            VALUES (${dashboardId}, ${changeRows[0].id}, ${brief.briefText}, ${brief.pixiiPrompt})
          `;
          alertItems.push({ change, brief });
          newChanges++;
        }
      }
    }

    await db`UPDATE dashboards SET last_scanned_at = NOW() WHERE id = ${dashboardId}`;

    if (alertItems.length > 0) {
      await sendChangeAlert(dashboard.email, dashboardId, dashboard.asin, alertItems);
    }

    return NextResponse.json({ success: true, newChanges });
  } catch (err) {
    console.error('[api/scan]', err);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
