-- 읽기만 해요. 결과 한 칸이 전체 데이터(초대 코드·비공개 기록 포함)예요. 절대 공유하지 마세요.
select json_build_object(
  'made_at', now(),
  'settings', (select coalesce(json_agg(t), '[]') from public.settings t),
  'members',  (select coalesce(json_agg(t), '[]') from public.members t),
  'items',    (select coalesce(json_agg(t), '[]') from public.items t),
  'photos',   (select coalesce(json_agg(t), '[]') from public.photos t)
) as backup;
