-- 在 Supabase SQL Editor 執行一次。
create table if not exists public.questions (
  id uuid primary key default gen_random_uuid(),
  type text not null check (type in ('font', 'layout', 'compare')),
  prompt text not null,
  options jsonb not null default '[]'::jsonb,
  answer int not null default 0,
  explanation text not null default '',
  media jsonb not null default '{}'::jsonb,
  author text not null default '',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.scores (
  id uuid primary key default gen_random_uuid(),
  nickname text not null check (char_length(nickname) between 1 and 16),
  score int not null check (score >= 0),
  correct int not null,
  total int not null,
  created_at timestamptz not null default now()
);

alter table public.questions enable row level security;
alter table public.scores enable row level security;

-- 課程規則允許不做登入，所以題庫開放 anon 增修刪。報告結束後可把後三條刪掉改成唯讀。
create policy "questions read" on public.questions for select using (true);
create policy "questions insert" on public.questions for insert with check (true);
create policy "questions update" on public.questions for update using (true) with check (true);
create policy "questions delete" on public.questions for delete using (true);

-- 分數只能新增與讀取，不能改、不能刪。
create policy "scores read" on public.scores for select using (true);
create policy "scores insert" on public.scores for insert with check (score <= 5000);

alter publication supabase_realtime add table public.questions;
alter publication supabase_realtime add table public.scores;
