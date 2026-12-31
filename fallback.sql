-- 문제가 생겼을 때: 예전의 열린 권한 대신 '본인 사진만 읽기'
begin;
drop policy if exists photos_read on public.photos;
create policy photos_read on public.photos for select to authenticated
  using (public.is_member() and owner = auth.uid());
commit;
