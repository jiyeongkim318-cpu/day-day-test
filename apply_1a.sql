-- 1A: 사진 읽기 권한. 데이터는 바꾸지 않아요. 여러 번 실행해도 결과가 같아요.
begin;
create or replace function public.photo_visible(pid text, powner uuid) returns boolean
language sql stable security definer set search_path = public as $$
  select public.is_member() and (
    powner = auth.uid()
    -- 사진 주인이 직접 공개한 기록에 붙어 있음
    or exists (select 1 from items i where i.owner = powner and not i.private and not i.deleted
               and position('"ph:' || pid || '"' in i.data::text) > 0)
    -- 주인의 비공개 기록에는 없고, 내가 볼 수 있는 기록에 붙어 있음
    or (not exists (select 1 from items i where i.owner = powner and i.private
                    and position('"ph:' || pid || '"' in i.data::text) > 0)
        and exists (select 1 from items i where (not i.private or i.owner = auth.uid())
                    and position('"ph:' || pid || '"' in i.data::text) > 0)));
$$;
revoke execute on function public.photo_visible(text, uuid) from public, anon;
grant execute on function public.photo_visible(text, uuid) to authenticated;
drop policy if exists photos_read on public.photos;
create policy photos_read on public.photos for select to authenticated
  using (public.photo_visible(id, owner));
commit;
