begin;
create table public.yj_spa_staff (
  user_id uuid primary key references auth.users(id) on delete cascade,
  role text not null check(role in ('practitioner','admin'))
);
alter table public.yj_spa_staff enable row level security;
revoke all on public.yj_spa_staff from public,anon,authenticated;
grant select on public.yj_spa_staff to authenticated;
create policy yj_read_own_role on public.yj_spa_staff for select to authenticated using(user_id=(select auth.uid()));

create function public.yj_set_staff(account_email text, staff_role text)
returns void language plpgsql security definer set search_path='' as $$
declare target uuid;
begin
  if not public.mw_is_admin() then raise exception '대표 관리자 권한이 필요합니다.'; end if;
  if staff_role is null or staff_role not in ('practitioner','admin','remove') then raise exception '권한을 확인해 주세요.'; end if;
  select id into target from auth.users where lower(email)=lower(btrim(account_email)) and email_confirmed_at is not null;
  if target is null then raise exception '이메일 인증이 완료된 계정을 찾을 수 없습니다.'; end if;
  if staff_role='remove' then
    delete from public.yj_spa_staff where user_id=target;
  else
    insert into public.yj_spa_staff values(target,staff_role) on conflict(user_id) do update set role=excluded.role;
  end if;
end;
$$;
revoke all on function public.yj_set_staff(text,text) from public,anon,authenticated;
grant execute on function public.yj_set_staff(text,text) to authenticated;

create table public.yj_spa_programs (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  title text not null check(length(btrim(title)) between 1 and 100),
  practitioner text not null check(length(btrim(practitioner)) between 1 and 60),
  description text not null check(length(btrim(description)) between 1 and 3000),
  duration integer check(duration between 1 and 480),
  price integer check(price between 0 and 10000000),
  category text not null check(category in ('body','relaxation','other')),
  image_path text check(image_path is null or image_path ~ ('^'||owner_id::text||'/[0-9a-f-]{36}[.](jpg|png|webp)$')),
  status text not null default 'draft' check(status in ('draft','pending','approved','changes','hidden')),
  review_note text not null default '' check(length(review_note)<=500),
  revision uuid not null default gen_random_uuid(),
  created_at timestamptz not null default now()
);
alter table public.yj_spa_programs enable row level security;
revoke all on public.yj_spa_programs from public,anon,authenticated;
grant select(id,title,practitioner,description,duration,price,category,image_path,status,created_at) on public.yj_spa_programs to anon;
grant select on public.yj_spa_programs to authenticated;
grant insert(title,practitioner,description,duration,price,category,image_path,status),
update(title,practitioner,description,duration,price,category,image_path,status,review_note) on public.yj_spa_programs to authenticated;
create policy yj_public on public.yj_spa_programs for select to anon,authenticated using(status='approved');
create policy yj_staff_read on public.yj_spa_programs for select to authenticated using(
  (select public.mw_is_admin()) or exists(select 1 from public.yj_spa_staff s
    where s.user_id=(select auth.uid()) and (s.role='admin' or owner_id=s.user_id))
);
create policy yj_staff_insert on public.yj_spa_programs for insert to authenticated with check(
  owner_id=(select auth.uid()) and status in ('draft','pending') and
  ((select public.mw_is_admin()) or exists(select 1 from public.yj_spa_staff s where s.user_id=(select auth.uid())))
);
create policy yj_staff_update on public.yj_spa_programs for update to authenticated
using ((select public.mw_is_admin()) or exists(select 1 from public.yj_spa_staff s
  where s.user_id=(select auth.uid()) and (s.role='admin' or owner_id=s.user_id)))
with check ((select public.mw_is_admin()) or exists(select 1 from public.yj_spa_staff s
  where s.user_id=(select auth.uid()) and (s.role='admin' or (owner_id=s.user_id and status in ('draft','pending')))));
create function public.yj_program_revision() returns trigger language plpgsql set search_path='' as $$
begin
  new.revision := gen_random_uuid();
  if not (public.mw_is_admin() or exists(select 1 from public.yj_spa_staff s where s.user_id=auth.uid() and s.role='admin'))
    then new.review_note := old.review_note; end if;
  if new.status='approved' then new.review_note := ''; end if;
  return new;
end;
$$;
revoke all on function public.yj_program_revision() from public,anon,authenticated;
create trigger yj_program_revision before update on public.yj_spa_programs for each row execute function public.yj_program_revision();

insert into storage.buckets(id,name,public,file_size_limit,allowed_mime_types)
values('yj-spa-programs','yj-spa-programs',false,5242880,array['image/jpeg','image/png','image/webp']);
create policy yj_photo_upload on storage.objects for insert to authenticated with check (
  bucket_id='yj-spa-programs' and (storage.foldername(name))[1]=(select auth.uid())::text
  and ((select public.mw_is_admin()) or exists(select 1 from public.yj_spa_staff s where s.user_id=(select auth.uid())))
);
create policy yj_photo_staff_read on storage.objects for select to authenticated using (
  bucket_id='yj-spa-programs' and ((select public.mw_is_admin()) or exists(select 1 from public.yj_spa_staff s
  where s.user_id=(select auth.uid()) and (s.role='admin' or (storage.foldername(name))[1]=s.user_id::text)))
);
create policy yj_photo_public_read on storage.objects for select to anon,authenticated using (
  bucket_id='yj-spa-programs' and exists(select 1 from public.yj_spa_programs p where p.status='approved' and p.image_path=storage.objects.name)
);
commit;
