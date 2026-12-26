-- What the real news talked about each day, and the copy a ranked game began with.
create table world_news (
  day text primary key,
  news text not null check (json_valid(news)),
  created_at text not null
);
alter table conquest_tickets add column today text;
