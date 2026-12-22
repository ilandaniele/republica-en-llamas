-- Solo Conquista: one cloud save per account, server-issued seeds and a ranking of replayed games.
create table conquest_saves (
  user_id text primary key references "user" ("id") on delete cascade,
  revision text not null,
  save text not null check (length(save) <= 65536),
  updated_at text not null
);

create table conquest_tickets (
  id text primary key,
  user_id text not null references "user" ("id") on delete cascade,
  seed integer not null,
  created_at text not null
);
create index conquest_tickets_user_created_idx on conquest_tickets (user_id, created_at desc);
create index conquest_tickets_created_idx on conquest_tickets (created_at);

create table conquest_runs (
  id text primary key,
  user_id text not null references "user" ("id") on delete cascade,
  ticket_id text not null unique,
  seed integer not null,
  home text not null,
  war_mode integer not null check (war_mode in (0, 1)),
  scenario_id text,
  start_as text not null check (start_as in ('civilian', 'president')),
  score integer not null check (score >= 0),
  turns integer not null,
  status text not null,
  best_office text not null,
  moves text not null check (length(moves) <= 24576),
  moves_hash text not null,
  created_at text not null,
  unique (user_id, seed, moves_hash)
);
create index conquest_runs_board_idx on conquest_runs (start_as, score desc, created_at);
