import { NextRequest, NextResponse } from 'next/server';
import { getDB } from '@/lib/db';
import { getSimulatedChange } from '@/lib/differ';
import { generateBrief } from '@/lib/claude';
import { scrapeAmazonListing } from '@/lib/scraper';

export async function POST(req: NextRequest) {
  try {
    const { dashboardId } = await req.json();
    const db = getDB();

    const dashboards = await db`SELECT * FROM dashboards WHERE id = ${dashboardId}`;
    if (!dashboards[0]) {
      return NextResponse.json({ error: 'Dashboard not found' }, { status: 404 });
    }
    const dashboard = dashboards[0];

    const competitorAsin =
      dashboard.competitor_asins?.[0] || `B0COMP${Math.random().toString(36).slice(2, 8).toUpperCase()}`;

    const change = getSimulatedChange(competitorAsin);
    const ownListing = await scrapeAmazonListing(dashboard.asin);

    const changeRows = await db`
      INSERT INTO changes (dashboard_id, asin, change_type, field, old_value, new_value, severity)
      VALUES (${dashboardId}, ${competitorAsin}, ${change.changeType}, ${change.field}, ${change.oldValue}, ${change.newValue}, ${change.severity})
      RETURNING id
    `;

    const brief = await generateBrief(change, ownListing);

    await db`
      INSERT INTO briefs (dashboard_id, change_id, brief_text, pixii_prompt)
      VALUES (${dashboardId}, ${changeRows[0].id}, ${brief.briefText}, ${brief.pixiiPrompt})
    `;

    return NextResponse.json({ success: true, changeId: changeRows[0].id });
  } catch (err) {
    console.error('[api/simulate]', err);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
