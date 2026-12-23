// Re-applies data/apps.json + data/changes.json to the SQLite DB.
// Default: inserts new entries only. `npm run seed -- --replace` overwrites rows with matching ids.
import Database from "better-sqlite3";
import fs from "node:fs";
import path from "node:path";
const dir = path.join(process.cwd(), "data");
const db = new Database(process.env.DATABASE_PATH || path.join(dir, "subscope.db"));
const replace = process.argv.includes("--replace");
const verb = replace ? "INSERT OR REPLACE" : "INSERT OR IGNORE";
const apps = JSON.parse(fs.readFileSync(path.join(dir, "apps.json"), "utf8"));
const changes = JSON.parse(fs.readFileSync(path.join(dir, "changes.json"), "utf8"));
const hasTable = db.prepare(`SELECT name FROM sqlite_master WHERE type='table' AND name='changes'`).get();
if (!hasTable) { console.log("DB not initialised yet; start the app once (it seeds automatically)."); process.exit(0); }
let a = 0, c = 0;
db.transaction(() => {
  for (const x of apps) a += db.prepare(`${verb} INTO apps (slug,name,category,website,section) VALUES (?,?,?,?,?)`).run(x.slug, x.name, x.category, x.website ?? null, x.section ?? 'subscriptions').changes;
  for (const x of changes) {
    if (!x.sourceUrl) throw new Error(`${x.id}: sourceUrl is required`);
    c += db.prepare(`${verb} INTO changes (id,app_slug,date,effective,type,title,prices_json,detail,region,source_url,source_name,origin) VALUES (?,?,?,?,?,?,?,?,?,?,?,'seed')`)
      .run(x.id, x.app, x.date, x.effective ?? null, x.type, x.title, JSON.stringify(x.prices ?? []), x.detail ?? null, x.region ?? null, x.sourceUrl, x.sourceName ?? null).changes;
  }
})();
console.log(`apps written: ${a}, changes written: ${c} (${replace ? "replace" : "insert-new-only"})`);
