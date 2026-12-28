// The parts of Cloudflare's D1 API that src/lib/db.ts uses
interface D1Result<T> {
  results: T[];
  meta: { changes: number };
}

interface D1PreparedStatement {
  bind(...values: (string | number | ArrayBuffer | null)[]): D1PreparedStatement;
  first<T>(): Promise<T | null>;
  all<T>(): Promise<D1Result<T>>;
  run(): Promise<D1Result<unknown>>;
}

interface D1Database {
  prepare(sql: string): D1PreparedStatement;
  batch(statements: D1PreparedStatement[]): Promise<D1Result<unknown>[]>;
}

interface CloudflareEnv {
  DB: D1Database;
  AI: { run(model: string, input: unknown): Promise<unknown> };
  AUTH_SECRET?: string;
  ADMIN_PASSWORD?: string;
  TELEGRAM_BOT_TOKEN?: string;
  /** The bot of the IELTS app, see src/lib/ielts/bot.ts */
  IELTS_BOT_TOKEN?: string;
  /** Id of the account, from wrangler.toml */
  CLOUDFLARE_ACCOUNT?: string;
  /** Can read the statistics of the account and nothing else, see src/lib/limitStore.ts */
  CLOUDFLARE_STATS_TOKEN?: string;
}
