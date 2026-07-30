/**
 * Simple migration runner for PostgreSQL.
 * Reads .sql files from the migrations directory in order and executes them.
 * Tracks applied migrations in a `_migrations` table.
 *
 * Usage: node migrations/migrate.mjs
 * Requires DATABASE_URL environment variable.
 */
import pg from 'pg';
import { readFileSync, readdirSync } from 'fs';
import { join, dirname } from 'path';
import { fileURLToPath } from 'url';

const __dirname = dirname(fileURLToPath(import.meta.url));

const connectionString = process.env.DATABASE_URL;
if (!connectionString) {
  console.error('ERROR: DATABASE_URL environment variable is required');
  process.exit(1);
}

const pool = new pg.Pool({ connectionString });

async function run() {
  const client = await pool.connect();
  try {
    // Create migrations tracking table
    await client.query(`
      CREATE TABLE IF NOT EXISTS _migrations (
        id SERIAL PRIMARY KEY,
        name VARCHAR(255) NOT NULL UNIQUE,
        applied_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
      );
    `);

    // Get already-applied migrations
    const { rows: applied } = await client.query('SELECT name FROM _migrations ORDER BY name');
    const appliedSet = new Set(applied.map(r => r.name));

    // Read migration files
    const files = readdirSync(__dirname)
      .filter(f => f.endsWith('.sql'))
      .sort();

    for (const file of files) {
      if (appliedSet.has(file)) {
        console.log(`SKIP  ${file} (already applied)`);
        continue;
      }

      const sql = readFileSync(join(__dirname, file), 'utf8');
      console.log(`APPLY ${file}...`);

      await client.query('BEGIN');
      try {
        await client.query(sql);
        await client.query('INSERT INTO _migrations (name) VALUES ($1)', [file]);
        await client.query('COMMIT');
        console.log(`  OK  ${file}`);
      } catch (err) {
        await client.query('ROLLBACK');
        console.error(`  FAIL ${file}:`, err.message);
        process.exit(1);
      }
    }

    console.log('All migrations applied successfully.');
  } finally {
    client.release();
    await pool.end();
  }
}

run().catch(err => {
  console.error('Migration runner failed:', err);
  process.exit(1);
});
