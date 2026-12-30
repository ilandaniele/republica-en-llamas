-- Several games per account, one row each. The seed names a game: it never changes while it is played.
create table conquest_games (
  user_id text not null references "user" ("id") on delete cascade,
  seed integer not null,
  revision text not null,
  save text not null check (length(save) <= 65536),
  updated_at text not null,
  primary key (user_id, seed)
);
create index conquest_games_user_updated_idx on conquest_games (user_id, updated_at desc);

-- As with run_saves, the Worker moves each old save when its owner reads it: the previous Worker
-- keeps writing to conquest_saves until the deploy ends.
alter table conquest_saves add column adopted_revision text;
