// 사랑방 마이그레이션을 PGlite(WASM Postgres)에 적용하고 RPC 동작을 확인해요.
// 사용: pnpm test:db  (supabase/migrations/*.sql 을 적용하고 supabase/tests/*.test.mjs 를 모두 실행해요)
import { PGlite } from "@electric-sql/pglite";
import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";

import { fileURLToPath, pathToFileURL } from "node:url";

const here = fileURLToPath(new URL(".", import.meta.url));
const dir = join(here, "../migrations");
const db = new PGlite();

// Supabase 흉내: 역할, auth 스키마, auth.uid()
await db.exec(`
  create role anon nologin;
  create role authenticated nologin;
  create schema auth;
  create table auth.users (id uuid primary key, email text);
  create function auth.uid() returns uuid language sql stable as $$
    select nullif(current_setting('request.jwt.claim.sub', true), '')::uuid
  $$;
  grant usage on schema auth to anon, authenticated;
  grant execute on function auth.uid() to anon, authenticated;
  grant usage on schema public to anon, authenticated;
  -- Supabase Realtime 흉내: 서버 방송(realtime.send)을 표에 남겨서 테스트에서 확인해요
  create schema realtime;
  create table realtime.sent (payload jsonb, event text, topic text, private boolean, at timestamptz default now());
  create function realtime.send(payload jsonb, event text, topic text, private boolean default true) returns void
    language sql as $$ insert into realtime.sent (payload, event, topic, private) values (payload, event, topic, private) $$;
  -- Supabase처럼 public 스키마의 새 테이블·함수 기본 권한을 열어 둬요 (마이그레이션이 직접 막는지 확인하려고)
  alter default privileges in schema public grant all on tables to anon, authenticated;
  alter default privileges in schema public grant all on sequences to anon, authenticated;
  alter default privileges in schema public grant execute on functions to anon, authenticated;
`);

for (const f of readdirSync(dir).filter((f) => f.endsWith(".sql")).sort()) {
  try {
    await db.exec(readFileSync(join(dir, f), "utf8"));
    console.log(`✓ ${f} 적용`);
  } catch (e) {
    console.log(`✗ ${f} 실패: ${e.message}`);
    process.exit(1);
  }
}

let pass = 0;
let fail = 0;
export const results = { pass: () => pass, fail: () => fail };

export async function as(uid, sql, params = []) {
  await db.exec(`reset role; select set_config('request.jwt.claim.sub', '${uid ?? ""}', false);`);
  await db.exec(uid === null ? "set role anon" : "set role authenticated");
  try {
    const r = await db.query(sql, params);
    return { rows: r.rows };
  } catch (e) {
    return { error: e.message };
  } finally {
    await db.exec("reset role");
  }
}

export async function rpc(uid, fn, args = []) {
  const ph = args.map((_, i) => `$${i + 1}`).join(", ");
  const r = await as(uid, `select public.${fn}(${ph}) as v`, args);
  if (r.error) return { error: r.error };
  return { data: r.rows[0].v };
}

export function check(name, cond, detail) {
  if (cond) {
    pass++;
    console.log(`  ✓ ${name}`);
  } else {
    fail++;
    console.log(`  ✗ ${name}`, detail === undefined ? "" : JSON.stringify(detail));
  }
}

export async function addUser(id, email) {
  await db.query("insert into auth.users (id, email) values ($1, $2)", [id, email]);
}

export const raw = (sql, params) => db.query(sql, params);

for (const f of readdirSync(here).filter((f) => f.endsWith(".test.mjs")).sort()) {
  console.log(`\n━━ ${f}`);
  const mod = await import(pathToFileURL(join(here, f)).href);
  await mod.default({ as, rpc, check, addUser, raw });
}
console.log(`\n결과: 통과 ${pass} · 실패 ${fail}`);
process.exit(fail ? 1 : 0);
