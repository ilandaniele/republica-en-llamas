-- The endless Conquista: games replayed by the server, one table per kind of character.
create table conquest_stories (
  id text primary key,
  user_id text not null references "user" ("id") on delete cascade,
  ticket_id text not null unique,
  seed integer not null,
  cast_group text not null check (cast_group in ('president', 'figure', 'civilian')),
  character text,
  scenario_id text,
  home text not null,
  war_mode integer not null check (war_mode in (0, 1)),
  score integer not null check (score >= 0),
  turns integer not null,
  status text not null,
  best_office text not null,
  moves text not null check (length(moves) <= 30000),
  moves_hash text not null,
  created_at text not null
);
create index conquest_stories_board_idx on conquest_stories (cast_group, score desc, created_at);
create index conquest_stories_user_idx on conquest_stories (user_id);
