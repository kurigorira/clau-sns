import path from "node:path";
import fs from "node:fs";
import Database from "better-sqlite3";
import { analyzePost } from "./analyzer";
import { MatchedRule, Post, PostInput } from "./types";

const DATA_DIR = path.join(process.cwd(), "data");
const DB_PATH = path.join(DATA_DIR, "app.db");

if (!fs.existsSync(DATA_DIR)) {
  fs.mkdirSync(DATA_DIR, { recursive: true });
}

declare global {
  var __snsDb: Database.Database | undefined;
}

function getDb(): Database.Database {
  if (!global.__snsDb) {
    const db = new Database(DB_PATH);
    db.pragma("journal_mode = WAL");
    db.exec(`
      CREATE TABLE IF NOT EXISTS posts (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        platform TEXT NOT NULL,
        content_type TEXT NOT NULL,
        author TEXT,
        url TEXT,
        title TEXT,
        body TEXT NOT NULL,
        posted_at TEXT,
        notes TEXT,
        created_at TEXT NOT NULL,
        overall_score INTEGER NOT NULL,
        risk_level TEXT NOT NULL,
        scam_score INTEGER NOT NULL,
        clickbait_score INTEGER NOT NULL,
        spam_score INTEGER NOT NULL,
        matched_rules TEXT NOT NULL
      );
    `);
    global.__snsDb = db;
  }
  return global.__snsDb;
}

interface PostRow {
  id: number;
  platform: string;
  content_type: string;
  author: string | null;
  url: string | null;
  title: string | null;
  body: string;
  posted_at: string | null;
  notes: string | null;
  created_at: string;
  overall_score: number;
  risk_level: string;
  scam_score: number;
  clickbait_score: number;
  spam_score: number;
  matched_rules: string;
}

function rowToPost(row: PostRow): Post {
  return {
    id: row.id,
    platform: row.platform as Post["platform"],
    contentType: row.content_type as Post["contentType"],
    author: row.author,
    url: row.url,
    title: row.title,
    body: row.body,
    postedAt: row.posted_at,
    notes: row.notes,
    createdAt: row.created_at,
    overallScore: row.overall_score,
    riskLevel: row.risk_level as Post["riskLevel"],
    scamScore: row.scam_score,
    clickbaitScore: row.clickbait_score,
    spamScore: row.spam_score,
    matchedRules: JSON.parse(row.matched_rules) as MatchedRule[],
  };
}

export function createPost(input: PostInput): Post {
  const db = getDb();
  const analysis = analyzePost({ title: input.title, body: input.body });
  const createdAt = new Date().toISOString();

  const stmt = db.prepare(`
    INSERT INTO posts (
      platform, content_type, author, url, title, body, posted_at, notes,
      created_at, overall_score, risk_level, scam_score, clickbait_score,
      spam_score, matched_rules
    ) VALUES (
      @platform, @contentType, @author, @url, @title, @body, @postedAt, @notes,
      @createdAt, @overallScore, @riskLevel, @scamScore, @clickbaitScore,
      @spamScore, @matchedRules
    )
  `);

  const result = stmt.run({
    platform: input.platform,
    contentType: input.contentType,
    author: input.author ?? null,
    url: input.url ?? null,
    title: input.title ?? null,
    body: input.body,
    postedAt: input.postedAt ?? null,
    notes: input.notes ?? null,
    createdAt,
    overallScore: analysis.overallScore,
    riskLevel: analysis.level,
    scamScore: analysis.categoryScores.scam,
    clickbaitScore: analysis.categoryScores.clickbait,
    spamScore: analysis.categoryScores.spam,
    matchedRules: JSON.stringify(analysis.matchedRules),
  });

  return getPostById(Number(result.lastInsertRowid))!;
}

export function listPosts(filters?: {
  platform?: string;
  riskLevel?: string;
}): Post[] {
  const db = getDb();
  let query = "SELECT * FROM posts";
  const clauses: string[] = [];
  const params: Record<string, string> = {};

  if (filters?.platform) {
    clauses.push("platform = @platform");
    params.platform = filters.platform;
  }
  if (filters?.riskLevel) {
    clauses.push("risk_level = @riskLevel");
    params.riskLevel = filters.riskLevel;
  }
  if (clauses.length) {
    query += " WHERE " + clauses.join(" AND ");
  }
  query += " ORDER BY created_at DESC";

  const rows = db.prepare(query).all(params) as PostRow[];
  return rows.map(rowToPost);
}

export function getPostById(id: number): Post | null {
  const db = getDb();
  const row = db.prepare("SELECT * FROM posts WHERE id = ?").get(id) as
    | PostRow
    | undefined;
  return row ? rowToPost(row) : null;
}

export function deletePost(id: number): void {
  const db = getDb();
  db.prepare("DELETE FROM posts WHERE id = ?").run(id);
}
