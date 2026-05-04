import { NextRequest, NextResponse } from 'next/server';
import { getDB } from '@/lib/db';

export async function GET(req: NextRequest) {
  const id = req.nextUrl.searchParams.get('id');
  if (!id) return NextResponse.json({ error: 'id required' }, { status: 400 });

  const db = getDB();

  const dashboards = await db`SELECT * FROM dashboards WHERE id = ${id}`;
  if (!dashboards[0]) return NextResponse.json({ error: 'Not found' }, { status: 404 });

  const ownSnapshots = await db`
    SELECT * FROM snapshots
    WHERE dashboard_id = ${id} AND is_own = true
    ORDER BY scanned_at DESC LIMIT 1
  `;

  const changes = await db`
    SELECT c.*, b.brief_text, b.pixii_prompt
    FROM changes c
    LEFT JOIN briefs b ON b.change_id = c.id
    WHERE c.dashboard_id = ${id}
    ORDER BY c.detected_at DESC
    LIMIT 20
  `;

  return NextResponse.json({
    dashboard: dashboards[0],
    ownSnapshot: ownSnapshots[0] || null,
    changes,
  });
}
