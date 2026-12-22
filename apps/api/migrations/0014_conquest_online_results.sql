-- Online Conquista: how each account did in every finished match that counts for the ranking, written by the
-- room itself. `lineup` is a hash of the accounts that reached the end, to cap repeated matches per day.
create table conquest_online_results (
  room text not null,
  user_id text not null references "user" ("id") on delete cascade,
  lineup text not null,
  won integer not null check (won in (0, 1)),
  score integer not null check (score >= 0),
  played_on text not null,
  primary key (room, user_id)
);
create index conquest_online_results_board_idx on conquest_online_results (user_id, won, score);
create index conquest_online_results_lineup_idx on conquest_online_results (lineup, played_on, room);
