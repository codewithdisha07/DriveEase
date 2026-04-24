require('dotenv').config()
const Database = require('better-sqlite3')
const path = require('path')
const fs = require('fs')

const DB_PATH = path.join(__dirname, '../../database/driveease.db')
const SCHEMA_PATH = path.join(__dirname, '../../database/schema.sql')
const SEED_PATH = path.join(__dirname, '../../database/seed.sql')

let db

function getDb() {
  if (!db) {
    const dbDir = path.dirname(DB_PATH)
    if (!fs.existsSync(dbDir)) {
      fs.mkdirSync(dbDir, { recursive: true })
    }
    db = new Database(DB_PATH)
    db.pragma('journal_mode = WAL')
    db.pragma('foreign_keys = ON')
  }
  return db
}

function initDb() {
  const database = getDb()

  // Run base schema (all columns defined here — no separate migrations needed)
  const schema = fs.readFileSync(SCHEMA_PATH, 'utf8')
  database.exec(schema)

  // Seed only if cities table is empty
  const cityCount = database.prepare('SELECT COUNT(*) as count FROM cities').get()
  if (cityCount.count === 0) {
    const seed = fs.readFileSync(SEED_PATH, 'utf8')
    database.exec(seed)
    console.log('✅ Database seeded with sample data')
  }

  console.log('✅ Database initialized:', DB_PATH)
}

module.exports = { getDb, initDb }
