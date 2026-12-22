-- One run in progress per account and mode. Classic and career shared the single slot of classic_saves.
create table run_saves (
  user_id text not null references "user" ("id") on delete cascade,
  mode text not null check (mode in ('classic', 'career')),
  revision text not null,
  save text not null check (length(save) <= 32768),
  updated_at text not null,
  primary key (user_id, mode)
);

-- The Worker moves each save the first time its owner reads it, not this file: the previous Worker
-- keeps writing to classic_saves until the deploy ends. The old rows stay, in case it has to come back.
alter table classic_saves add column adopted_revision text;
