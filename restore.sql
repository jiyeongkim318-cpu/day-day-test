-- 빈 표에만 복원해요. 기록이나 사진이 남아 있으면 아무것도 하지 않고 멈춰요.
-- psql 사용: -v file=backup.json
\set content `cat :file`
begin;
do $$ begin
  if exists (select 1 from public.items) or exists (select 1 from public.photos) then
    raise exception 'tables are not empty: restore cancelled';
  end if;
end $$;
create temp table b on commit drop as select :'content'::json as j;
alter table public.items disable trigger items_touch;
insert into public.settings select * from json_populate_recordset(null::public.settings, (select j->'settings' from b)) on conflict do nothing;
insert into public.members  select * from json_populate_recordset(null::public.members,  (select j->'members'  from b)) on conflict do nothing;
insert into public.items    select * from json_populate_recordset(null::public.items,    (select j->'items'    from b));
insert into public.photos   select * from json_populate_recordset(null::public.photos,   (select j->'photos'   from b));
alter table public.items enable trigger items_touch;
commit;
