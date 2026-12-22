-- Online Conquista: rooms the host made public, listed while they wait for players. The room itself lives
-- in its Durable Object, which writes and deletes its own row; `expires_at` hides whatever it could not delete.
create table conquest_public_rooms (
  code text primary key,
  host_name text,
  scenario_id text,
  war_mode integer not null check (war_mode in (0, 1)),
  players integer not null check (players > 0),
  max_players integer not null,
  opened_at integer not null,
  expires_at integer not null
);
create index conquest_public_rooms_expires_idx on conquest_public_rooms (expires_at desc);
