import { NextRequest, NextResponse } from 'next/server';
import { getDB } from '@/lib/db';
import { scrapeAmazonListing } from '@/lib/scraper';
import { detectChanges } from '@/lib/differ';
import { generateBrief } from '@/lib/claude';
import { sendChangeAlert, type ChangeWithBrief } from '@/lib/email';

export async function GET(req: NextRequest) {
  const secret = req.headers.get('x-cron-secret');
  if (secret !== process.env.CRON_SECRET) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const db = getDB();
  const dashboards = await db`SELECT * FROM dashboards`;
  let totalChanges = 0;

  for (const dashboard of dashboards) {
    try {
      const ownListing = await scrapeAmazonListing(dashboard.asin);
      const alertItems: ChangeWithBrief[] = [];

      for (const compAsin of (dashboard.competitor_asins || []).slice(0, 5)) {
        const prevSnaps = await db`
          SELECT * FROM snapshots WHERE dashboard_id = ${dashboard.id} AND asin = ${compAsin}
          ORDER BY scanned_at DESC LIMIT 1
        `;

        const listing = await scrapeAmazonListing(compAsin);
        await db`
          INSERT INTO snapshots (dashboard_id, asin, is_own, title, bullets, price, bsr, rating, review_count, main_image)
          VALUES (${dashboard.id}, ${listing.asin}, false, ${listing.title}, ${listing.bullets}, ${listing.price}, ${listing.bsr}, ${listing.rating}, ${listing.reviewCount}, ${listing.mainImage})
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
              VALUES (${dashboard.id}, ${change.asin}, ${change.changeType}, ${change.field}, ${change.oldValue}, ${change.newValue}, ${change.severity})
              RETURNING id
            `;
            const brief = await generateBrief(change, ownListing);
            await db`
              INSERT INTO briefs (dashboard_id, change_id, brief_text, pixii_prompt)
              VALUES (${dashboard.id}, ${changeRows[0].id}, ${brief.briefText}, ${brief.pixiiPrompt})
            `;
            alertItems.push({ change, brief });
            totalChanges++;
          }
        }
      }

      await db`UPDATE dashboards SET last_scanned_at = NOW() WHERE id = ${dashboard.id}`;

      if (alertItems.length > 0) {
        await sendChangeAlert(dashboard.email, dashboard.id, dashboard.asin, alertItems);
      }
    } catch (err) {
      console.error(`[cron] Error processing dashboard ${dashboard.id}:`, err);
    }
  }

  return NextResponse.json({ ok: true, dashboardsProcessed: dashboards.length, totalChanges });
}
