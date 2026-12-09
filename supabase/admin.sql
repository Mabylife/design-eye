-- 後台密碼。在 schema.sql、seed.sql 之後執行一次。
-- 執行前把下面的「請改成你的密碼」換成真正的密碼。這份檔案在公開 repo 裡，不要把改過的版本 commit 回去。
-- 之後要換密碼，只要再執行最後那段 insert ... on conflict 即可。

create extension if not exists pgcrypto with schema extensions;
create schema if not exists private;
revoke all on schema private from anon, authenticated;

create table if not exists private.admin_password (
  id int primary key default 1 check (id = 1),
  hash text not null
);

-- 題庫改成只能透過下面的函式修改：拿掉前台直接寫入的權限
drop policy if exists "questions insert" on public.questions;
drop policy if exists "questions update" on public.questions;
drop policy if exists "questions delete" on public.questions;

create or replace function public.admin_check(pw text)
returns boolean language sql stable security definer
set search_path = private, extensions, public as $$
  select exists (select 1 from private.admin_password where hash = crypt(pw, hash));
$$;

create or replace function public.admin_save_question(pw text, q jsonb)
returns uuid language plpgsql security definer
set search_path = private, extensions, public as $$
declare qid uuid;
begin
  if not public.admin_check(pw) then raise exception '密碼錯誤' using errcode = '28P01'; end if;
  if q->>'id' is null then
    insert into public.questions (type, prompt, options, answer, explanation, media, author)
    values (q->>'type', q->>'prompt', q->'options', (q->>'answer')::int, q->>'explanation', q->'media', q->>'author')
    returning id into qid;
  else
    update public.questions set
      type = q->>'type', prompt = q->>'prompt', options = q->'options', answer = (q->>'answer')::int,
      explanation = q->>'explanation', media = q->'media', author = q->>'author', updated_at = now()
    where id = (q->>'id')::uuid
    returning id into qid;
  end if;
  return qid;
end $$;

create or replace function public.admin_delete_question(pw text, qid uuid)
returns void language plpgsql security definer
set search_path = private, extensions, public as $$
begin
  if not public.admin_check(pw) then raise exception '密碼錯誤' using errcode = '28P01'; end if;
  delete from public.questions where id = qid;
end $$;

create or replace function public.admin_clear_scores(pw text)
returns void language plpgsql security definer
set search_path = private, extensions, public as $$
begin
  if not public.admin_check(pw) then raise exception '密碼錯誤' using errcode = '28P01'; end if;
  delete from public.scores where true;
end $$;

grant execute on function public.admin_check(text), public.admin_save_question(text, jsonb),
  public.admin_delete_question(text, uuid), public.admin_clear_scores(text) to anon;

insert into private.admin_password (id, hash) values (1, crypt('請改成你的密碼', gen_salt('bf')))
on conflict (id) do update set hash = excluded.hash;
