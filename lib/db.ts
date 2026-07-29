import Database from "better-sqlite3";
import path from "path";
import { randomUUID } from "crypto";

// One shared connection for the whole app. The database is a single file: data/fieldforce.db
const dbPath = path.join(process.cwd(), "data", "fieldforce.db");

let _db: Database.Database | null = null;

export function db(): Database.Database {
  if (_db) return _db;
  const fs = require("fs");
  fs.mkdirSync(path.dirname(dbPath), { recursive: true });
  _db = new Database(dbPath);
  _db.pragma("journal_mode = WAL");
  _db.exec(`
    CREATE TABLE IF NOT EXISTS clients (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      industry TEXT DEFAULT '',
      location TEXT DEFAULT '',
      offer TEXT DEFAULT '',
      discounts TEXT DEFAULT '',
      pricing TEXT DEFAULT '',
      logoUrl TEXT DEFAULT '',
      notes TEXT DEFAULT '',
      portalToken TEXT UNIQUE NOT NULL,
      metaAdAccount TEXT DEFAULT '',
      metaToken TEXT DEFAULT '',
      createdAt TEXT DEFAULT (datetime('now'))
    );
    CREATE TABLE IF NOT EXISTS library_ads (
      id TEXT PRIMARY KEY,
      kind TEXT NOT NULL,
      title TEXT NOT NULL,
      industry TEXT DEFAULT '',
      content TEXT DEFAULT '',
      imageUrl TEXT DEFAULT '',
      performance TEXT DEFAULT '',
      createdAt TEXT DEFAULT (datetime('now'))
    );
    CREATE TABLE IF NOT EXISTS client_ads (
      id TEXT PRIMARY KEY,
      clientId TEXT NOT NULL REFERENCES clients(id) ON DELETE CASCADE,
      libraryAdId TEXT REFERENCES library_ads(id) ON DELETE SET NULL,
      kind TEXT NOT NULL,
      title TEXT NOT NULL,
      copy TEXT DEFAULT '',
      imageUrl TEXT DEFAULT '',
      status TEXT DEFAULT 'DRAFT',
      feedback TEXT DEFAULT '',
      createdAt TEXT DEFAULT (datetime('now')),
      updatedAt TEXT DEFAULT (datetime('now'))
    );
  `);
  return _db;
}

export type Client = {
  id: string;
  name: string;
  industry: string;
  location: string;
  offer: string;
  discounts: string;
  pricing: string;
  logoUrl: string;
  notes: string;
  portalToken: string;
  metaAdAccount: string;
  metaToken: string;
  createdAt: string;
};

export type LibraryAd = {
  id: string;
  kind: "SCRIPT" | "GRAPHIC";
  title: string;
  industry: string;
  content: string;
  imageUrl: string;
  performance: string;
  createdAt: string;
};

export type ClientAd = {
  id: string;
  clientId: string;
  libraryAdId: string | null;
  kind: "SCRIPT" | "GRAPHIC";
  title: string;
  copy: string;
  imageUrl: string;
  status: "DRAFT" | "SENT" | "APPROVED" | "CHANGES_REQUESTED";
  feedback: string;
  createdAt: string;
  updatedAt: string;
};

export const newId = () => randomUUID();
