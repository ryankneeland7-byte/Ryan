// Seeds example data so the app isn't empty on first run. Safe to re-run; skips if data exists.
const Database = require("better-sqlite3");
const path = require("path");
const fs = require("fs");
const { randomUUID } = require("crypto");

const dbPath = path.join(process.cwd(), "data", "fieldforce.db");
fs.mkdirSync(path.dirname(dbPath), { recursive: true });
const db = new Database(dbPath);

db.exec(`
  CREATE TABLE IF NOT EXISTS clients (
    id TEXT PRIMARY KEY, name TEXT NOT NULL, industry TEXT DEFAULT '', location TEXT DEFAULT '',
    offer TEXT DEFAULT '', discounts TEXT DEFAULT '', pricing TEXT DEFAULT '', logoUrl TEXT DEFAULT '',
    notes TEXT DEFAULT '', portalToken TEXT UNIQUE NOT NULL, metaAdAccount TEXT DEFAULT '',
    metaToken TEXT DEFAULT '', createdAt TEXT DEFAULT (datetime('now'))
  );
  CREATE TABLE IF NOT EXISTS library_ads (
    id TEXT PRIMARY KEY, kind TEXT NOT NULL, title TEXT NOT NULL, industry TEXT DEFAULT '',
    content TEXT DEFAULT '', imageUrl TEXT DEFAULT '', performance TEXT DEFAULT '',
    createdAt TEXT DEFAULT (datetime('now'))
  );
  CREATE TABLE IF NOT EXISTS client_ads (
    id TEXT PRIMARY KEY,
    clientId TEXT NOT NULL REFERENCES clients(id) ON DELETE CASCADE,
    libraryAdId TEXT REFERENCES library_ads(id) ON DELETE SET NULL,
    kind TEXT NOT NULL, title TEXT NOT NULL, copy TEXT DEFAULT '', imageUrl TEXT DEFAULT '',
    status TEXT DEFAULT 'DRAFT', feedback TEXT DEFAULT '',
    createdAt TEXT DEFAULT (datetime('now')), updatedAt TEXT DEFAULT (datetime('now'))
  );
`);

const existing = db.prepare("SELECT COUNT(*) AS n FROM library_ads").get();
if (existing.n > 0) {
  console.log("Data already exists — skipping seed.");
  process.exit(0);
}

db.prepare(
  `INSERT INTO library_ads (id, kind, title, industry, content, performance) VALUES (?, ?, ?, ?, ?, ?)`
).run(
  randomUUID(),
  "SCRIPT",
  "EXAMPLE — Spring Special Video Hook",
  "Window washing",
  `[HOOK — first 3 seconds]\nYour windows are costing you curb appeal. Here's the proof.\n\n[BODY]\nHi, I'm {owner} with {company}. Every spring we open up just 20 spots for our Spring Shine Special — a full exterior window clean for {price}.\n\nWe show up on time, we're fully insured, and if you're not blown away by the difference, you don't pay. Simple as that.\n\n[CTA]\nTap "Learn More," answer 3 quick questions, and we'll text you a free quote within the hour. {offer} — but only while the 20 spots last.`,
  "Example template — replace with your real top performer"
);

db.prepare(
  `INSERT INTO library_ads (id, kind, title, industry, content, performance) VALUES (?, ?, ?, ?, ?, ?)`
).run(
  randomUUID(),
  "SCRIPT",
  "EXAMPLE — Neighbor Testimonial Angle",
  "Lawn care",
  `[HOOK]\n"I fired my old lawn guy after one visit from these folks."\n\n[BODY]\nThat's a real review from a {city} homeowner. {company} keeps lawns in {area} green, edged, and photo-ready — starting at just {price}.\n\nNo contracts. No no-shows. Just a lawn your neighbors will ask about.\n\n[CTA]\nGet your free same-day quote — tap below. First mow is {discount} this month.`,
  "Example template — replace with your real top performer"
);

db.prepare(
  `INSERT INTO library_ads (id, kind, title, industry, content, performance) VALUES (?, ?, ?, ?, ?, ?)`
).run(
  randomUUID(),
  "GRAPHIC",
  "EXAMPLE — Before/After Split Graphic",
  "Any home service",
  "Split-screen before/after layout. Left side: dirty/neglected. Right side: sparkling clean result. Bold headline across the top with the offer, company colors as accent bar at bottom with logo, phone number, and a 'Free Estimate' button-style CTA in the corner.",
  "Example template — replace with your real top performer"
);

const clientId = randomUUID();
db.prepare(
  `INSERT INTO clients (id, name, industry, location, offer, discounts, pricing, notes, portalToken) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`
).run(
  clientId,
  "EXAMPLE — Crystal Clear Window Co.",
  "Window washing",
  "Boise, ID + 30 miles",
  "Free estimate + 10% off first clean",
  "15% off for veterans and seniors",
  "Homes from $149, storefronts from $99/mo",
  "Family-owned since 2009. 5-star Google rating with 200+ reviews. This is an example client — delete it once you've added a real one.",
  "demo-portal-example"
);

console.log("Seeded example library ads and one example client.");
console.log("Example client portal: /portal/demo-portal-example");
