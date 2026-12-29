-- Calls to the AI per player and UTC day. No foreign key: deleting an account must not lower the day's total.
create table ai_usage (
  day text not null,
  user_id text not null,
  calls integer not null default 0 check (calls >= 0),
  refunded integer not null default 0 check (refunded between 0 and calls),
  primary key (day, user_id)
) without rowid;
