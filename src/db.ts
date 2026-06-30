import Database from 'better-sqlite3'
import { mkdirSync } from 'node:fs'
import { dirname } from 'node:path'
import { env } from './config/env.js'

const dbPath = env.NODE_ENV === 'test' ? ':memory:' : env.DB_PATH

if (dbPath !== ':memory:') {
  mkdirSync(dirname(dbPath), { recursive: true })
}

export const db = new Database(dbPath)

db.exec(`
  CREATE TABLE IF NOT EXISTS posts (
    id         TEXT PRIMARY KEY,
    author     TEXT NOT NULL,
    body       TEXT NOT NULL,
    created_at TEXT NOT NULL DEFAULT (datetime('now'))
  );

  CREATE TABLE IF NOT EXISTS topics (
    id         INTEGER PRIMARY KEY AUTOINCREMENT,
    topic      TEXT NOT NULL,
    active     INTEGER NOT NULL DEFAULT 1,
    created_at TEXT NOT NULL DEFAULT (datetime('now'))
  );
`)

// Seed standardämnen om tabellen är tom
const topicCount = (db.prepare('SELECT COUNT(*) as n FROM topics').get() as { n: number }).n
if (topicCount === 0) {
  const insert = db.prepare('INSERT INTO topics (topic) VALUES (?)')
  const topics = [
    'Vad är det bästa med att jobba med DevOps?',
    'Beskriv din deploy-pipeline med emojis',
    'Vilket verktyg saknar du mest i produktionsmiljön?',
    'Vad är skillnaden mellan en senior och en junior dev i produktion?',
    'Ditt bästa tips för att hålla en server uppe',
  ]
  topics.forEach((t) => insert.run(t))
}

export interface PostRow {
  id: string
  author: string
  body: string
  created_at: string
}
