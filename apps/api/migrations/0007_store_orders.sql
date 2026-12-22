alter table redeem_codes add column revoked_at text;

create table store_orders (
  order_id text primary key,
  order_number integer not null,
  email_hash text not null,
  code_hash text not null references redeem_codes (code_hash),
  created_at text not null
);

create index store_orders_claim on store_orders (order_number, email_hash);
