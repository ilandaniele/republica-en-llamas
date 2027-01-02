-- Which guest became which account, so a room that only knows the guest gives the seat to the account.
-- No foreign key on the guest: its user is deleted right after linking.
create table guest_links (
  guest_id text primary key,
  user_id text not null references "user" ("id") on delete cascade,
  linked_at text not null
) without rowid;
create index guest_links_user_idx on guest_links (user_id);
create index guest_links_linked_idx on guest_links (linked_at);
