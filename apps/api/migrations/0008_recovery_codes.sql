-- One recovery code per account, stored hashed; it replaces the emailed reset link while there is no domain.
create table recovery_codes (
  user_id text primary key references "user" ("id") on delete cascade,
  code_hash text not null,
  created_at text not null default (strftime('%Y-%m-%dT%H:%M:%fZ', 'now'))
);
