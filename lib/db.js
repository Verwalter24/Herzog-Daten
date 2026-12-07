import { neon } from "@neondatabase/serverless";

let q = null;
let ready = null;

export const dbUrl = () => process.env.DATABASE_URL || process.env.POSTGRES_URL || "";

/** Returns the tagged-template query function, creating tables on first use. */
export async function sql() {
  if (!q) {
    if (!dbUrl()) throw new Error("Datenbank ist nicht verbunden (DATABASE_URL fehlt)");
    q = neon(dbUrl());
  }
  if (!ready) ready = migrate(q).catch((e) => { ready = null; throw e; });
  await ready;
  return q;
}

async function migrate(q) {
  await q`create table if not exists hz_accounts(
    email text primary key, name text, tenant text, refresh text not null, created bigint not null)`;
  await q`alter table hz_accounts add column if not exists cals text`;
  await q`create table if not exists hz_settings(key text primary key, value text not null)`;
}
