-- our days 설정 (Supabase SQL Editor에 전체 붙여넣고 Run, 한 번만)
create table public.settings (id int primary key default 1 check (id = 1), code text not null);
create table public.members (uid uuid primary key references auth.users(id) on delete cascade, joined_at timestamptz not null default now());
create table public.items (
  id text primary key, kind text not null, owner uuid not null,
  shared boolean not null default false, private boolean not null default false,
  data jsonb not null default '{}', deleted boolean not null default false,
  created_at timestamptz not null default now(), updated_at timestamptz not null default now());
create table public.photos (id text primary key, owner uuid not null default auth.uid(), data text not null check (length(data) < 600000));
create index items_updated on public.items (updated_at);

-- 친구 초대 코드 (친구들에게만 알려주세요)
insert into public.settings (code) values ('test-invite');

create function public.is_member() returns boolean language sql stable security definer set search_path = public as
$$ select exists (select 1 from members where uid = auth.uid()) $$;

create function public.join_group(invite text) returns void language plpgsql security definer set search_path = public as $$
begin
  if auth.uid() is null then raise exception 'login required'; end if;
  if exists (select 1 from members where uid = auth.uid()) then return; end if;
  lock table members in exclusive mode;
  if invite is distinct from (select code from settings) then raise exception 'wrong code'; end if;
  if (select count(*) from members) >= 4 then raise exception 'group is full'; end if;
  insert into members (uid) values (auth.uid());
end $$;

create function public.touch() returns trigger language plpgsql as $$
begin
  new.updated_at := now();
  if tg_op = 'UPDATE' then
    new.owner := old.owner; new.kind := old.kind; new.shared := old.shared; new.created_at := old.created_at;
  end if;
  return new;
end $$;
create trigger items_touch before insert or update on public.items for each row execute function public.touch();

alter table public.settings enable row level security;
alter table public.members enable row level security;
alter table public.items enable row level security;
alter table public.photos enable row level security;

create policy members_read on public.members for select to authenticated using (public.is_member());
-- 나만 보기는 본인만
create policy items_read on public.items for select to authenticated
  using (public.is_member() and (not private or owner = auth.uid()));
create policy items_add on public.items for insert to authenticated
  with check (public.is_member() and (owner = auth.uid() or (shared and not private and kind in ('ev','ch','bucket','conf'))));
create policy items_edit on public.items for update to authenticated
  using (public.is_member() and (owner = auth.uid() or (shared and not private)))
  with check (public.is_member() and (owner = auth.uid() or (shared and not private)));
create policy photos_read on public.photos for select to authenticated using (public.is_member());
create policy photos_add on public.photos for insert to authenticated with check (public.is_member() and owner = auth.uid());

revoke all on public.settings, public.members, public.items, public.photos from anon, authenticated;
grant select on public.members to authenticated;
grant select, insert, update on public.items to authenticated;
grant select, insert on public.photos to authenticated;
revoke execute on function public.join_group(text) from public, anon;
grant execute on function public.join_group(text), public.is_member() to authenticated;
