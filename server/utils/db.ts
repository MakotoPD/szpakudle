import postgres from 'postgres'

const sql = postgres(process.env.DATABASE_URL ?? 'postgres://localhost:5432/szpakudle', { onnotice: () => {} })
let ready: Promise<unknown> | undefined

// Schemat tworzy się sam przy pierwszym zapytaniu.
// daily: piosenka dnia · users: konta z Discorda · games: runda gracza (zalogowanego 'u:<id>' albo anonimowego 'a:<uuid>').
// games.step: null = w trakcie, 1–6 = trafione w tej próbie, 0 = przegrana. ranked = skończona w swoim dniu.
export async function useDb() {
  ready ??= (async () => {
    await sql`create table if not exists daily (day date primary key, song_id bigint not null)`
    await sql`create table if not exists users (id text primary key, nick text not null, avatar text, created_at timestamptz not null default now())`
    await sql`create unique index if not exists users_nick on users (lower(nick))`
    await sql`create table if not exists games (
      day date not null, player text not null, guesses jsonb not null default '[]',
      step smallint, ranked boolean not null default false, primary key (day, player))`
    // Bitwy: pokój z ustawieniami i wylosowanymi utworami (tajne), gracze i ich rundy. Poza rankingiem.
    await sql`create table if not exists battles (
      code text primary key, host text not null, max_players smallint not null, rounds smallint not null,
      time_limit smallint not null, pace text not null, albums jsonb not null, songs jsonb not null,
      status text not null default 'lobby', started_at timestamptz, created_at timestamptz not null default now())`
    await sql`create table if not exists battle_players (
      code text not null references battles(code) on delete cascade, player text not null, nick text not null,
      joined_at timestamptz not null default now(), primary key (code, player))`
    await sql`create table if not exists battle_rounds (
      code text not null references battles(code) on delete cascade, player text not null, round smallint not null,
      started_at timestamptz not null, guesses jsonb not null default '[]', step smallint, finished_at timestamptz,
      primary key (code, player, round))`
    // Podpowiedź (pokazanie płyty) odejmuje punkt; zapisujemy ją przy rundzie.
    await sql`alter table games add column if not exists hint boolean not null default false`
    await sql`alter table battle_rounds add column if not exists hint boolean not null default false`
    // Zaplanowane usunięcie konta (14 dni na rozmyślenie); null = brak.
    await sql`alter table users add column if not exists delete_at timestamptz`
  })().catch((e) => { ready = undefined; throw e })
  await ready
  return sql
}
