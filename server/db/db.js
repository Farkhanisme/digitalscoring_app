import Database from "better-sqlite3";
import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const DB_NAME = "match.db";
const DB_PATH = path.join(__dirname, DB_NAME);

const SQLITE_TIMEOUT = 5000;

const db = new Database(DB_PATH, {
  timeout: SQLITE_TIMEOUT,
});

db.pragma("journal_mode = WAL");
db.pragma("synchronous = NORMAL");
db.pragma("temp_store = MEMORY");
db.pragma("cache_size = -10000");

console.log("Terhubung ke database SQLite (better-sqlite3) di:", DB_PATH);

export default db;
