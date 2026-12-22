create table store_withdrawals (
  order_id text primary key references store_orders (order_id),
  request_number text not null unique,
  requested_at text not null
);
