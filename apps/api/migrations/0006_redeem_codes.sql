create table redeem_codes (
  code_hash text primary key,
  entitlement text not null,
  batch text not null,
  created_at text not null default (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
  redeemed_by text references "user" ("id") on delete set null,
  redeemed_at text
);

create index redeem_codes_batch on redeem_codes (batch);
