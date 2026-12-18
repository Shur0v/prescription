import { randomBytes, scryptSync } from "node:crypto";
import { readFile } from "node:fs/promises";
import { Client } from "pg";

try { process.loadEnvFile(".env.local"); } catch (error) { if (error.code !== "ENOENT") throw error; }
if (!process.env.PRESCRIBE_DATABASE_URL) throw new Error("Set PRESCRIBE_DATABASE_URL first.");
const client = new Client({ connectionString: process.env.PRESCRIBE_DATABASE_URL });
await client.connect();
try {
  await client.query(await readFile(new URL("../db/001_preview.sql", import.meta.url), "utf8"));
  const login = "preview-admin";
  const password = randomBytes(21).toString("base64url");
  const salt = randomBytes(16).toString("hex");
  const hashed = salt + ":" + scryptSync(password, salt, 64).toString("hex");
  const saved = await client.query("INSERT INTO preview_admin (login,password_hash) VALUES ($1,$2) ON CONFLICT DO NOTHING RETURNING login", [login, hashed]);
  if (saved.rowCount) console.log("Administrator ID " + login + "\nTemporary password " + password);
  else console.log("The preview administrator already exists.");
} finally { await client.end(); }
