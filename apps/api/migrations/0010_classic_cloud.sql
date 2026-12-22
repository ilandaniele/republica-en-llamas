-- Classic and career: the run in progress of each account, to continue it on another device.
create table classic_saves (
  user_id text primary key references "user" ("id") on delete cascade,
  revision text not null,
  save text not null check (length(save) <= 32768),
  updated_at text not null
);
