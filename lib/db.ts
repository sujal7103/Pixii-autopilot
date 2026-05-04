import { neon } from '@neondatabase/serverless';

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type Row = Record<string, any>;

let _sql: ReturnType<typeof neon> | null = null;

function getRawDB() {
  if (!_sql) {
    _sql = neon(process.env.DATABASE_URL!);
  }
  return _sql;
}

// Typed wrapper so callers get Row[] back instead of the union type
export function getDB() {
  const raw = getRawDB();
  return async (strings: TemplateStringsArray, ...values: unknown[]): Promise<Row[]> => {
    const result = await raw(strings, ...values);
    return result as Row[];
  };
}

export async function initDB() {
  const db = getDB();

  await db`
    CREATE TABLE IF NOT EXISTS dashboards (
      id TEXT PRIMARY KEY,
      asin TEXT NOT NULL,
      email TEXT NOT NULL,
      competitor_asins TEXT[] DEFAULT '{}',
      created_at TIMESTAMPTZ DEFAULT NOW(),
      last_scanned_at TIMESTAMPTZ
    )
  `;

  await db`
    CREATE TABLE IF NOT EXISTS snapshots (
      id SERIAL PRIMARY KEY,
      dashboard_id TEXT REFERENCES dashboards(id) ON DELETE CASCADE,
      asin TEXT NOT NULL,
      is_own BOOLEAN DEFAULT FALSE,
      title TEXT,
      bullets TEXT[],
      price TEXT,
      bsr INTEGER,
      rating NUMERIC(3,1),
      review_count INTEGER,
      main_image TEXT,
      scanned_at TIMESTAMPTZ DEFAULT NOW()
    )
  `;

  await db`
    CREATE TABLE IF NOT EXISTS changes (
      id SERIAL PRIMARY KEY,
      dashboard_id TEXT REFERENCES dashboards(id) ON DELETE CASCADE,
      asin TEXT NOT NULL,
      change_type TEXT NOT NULL,
      field TEXT NOT NULL,
      old_value TEXT,
      new_value TEXT,
      severity TEXT DEFAULT 'medium',
      detected_at TIMESTAMPTZ DEFAULT NOW(),
      acknowledged BOOLEAN DEFAULT FALSE
    )
  `;

  await db`
    CREATE TABLE IF NOT EXISTS briefs (
      id SERIAL PRIMARY KEY,
      dashboard_id TEXT REFERENCES dashboards(id) ON DELETE CASCADE,
      change_id INTEGER REFERENCES changes(id),
      brief_text TEXT NOT NULL,
      pixii_prompt TEXT,
      created_at TIMESTAMPTZ DEFAULT NOW()
    )
  `;
}
