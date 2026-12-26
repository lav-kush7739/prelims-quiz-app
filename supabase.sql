create table public.quizzes (
  id uuid default gen_random_uuid() primary key,
  user_id uuid references auth.users(id) on delete cascade not null,
  title text not null,
  description text,
  question_count integer not null,
  quiz_data jsonb not null,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

create table public.quiz_attempts (
  id uuid default gen_random_uuid() primary key,
  user_id uuid references auth.users(id) on delete cascade not null,
  quiz_id uuid references public.quizzes(id) on delete cascade not null,
  score integer not null,
  total_questions integer not null,
  time_taken_seconds integer not null,
  timer_limit_seconds integer not null,
  user_answers jsonb not null,
  quiz_data jsonb,
  auto_submitted boolean default false,
  completed_at timestamp with time zone default timezone('utc'::text, now()) not null,
  constraint quiz_attempts_user_quiz_unique unique (user_id, quiz_id)
);

create table public.bookmarked_questions (
  id uuid default gen_random_uuid() primary key,
  user_id uuid references auth.users(id) on delete cascade not null,
  source_quiz_id uuid references public.quizzes(id) on delete set null,
  source_quiz_title text not null,
  source_question_id text,
  subject text not null default 'Uncategorized',
  theme text,
  question_data jsonb not null,
  question_hash text generated always as (
    md5(lower(trim(question_data->>'question')) || '|' || (question_data->'options')::text)
  ) stored,
  mastery_status text not null default 'saved'
    check (mastery_status in ('saved', 'reviewed', 'mastered')),
  last_answered_correctly boolean,
  incorrect_count integer not null default 0,
  last_practiced_at timestamp with time zone,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null,
  updated_at timestamp with time zone default timezone('utc'::text, now()) not null,
  unique (user_id, question_hash)
);

create index idx_bookmarks_user_subject_theme
  on public.bookmarked_questions (user_id, subject, theme);

create index idx_bookmarks_user_mastery
  on public.bookmarked_questions (user_id, mastery_status, last_answered_correctly);

create or replace function public.save_bookmarked_questions(p_bookmarks jsonb)
returns void
language sql
security invoker
set search_path = public
as $$
  insert into public.bookmarked_questions (
    user_id, source_quiz_id, source_quiz_title, source_question_id,
    subject, theme, question_data, last_answered_correctly, incorrect_count,
    last_practiced_at
  )
  select
    auth.uid(),
    nullif(item->>'source_quiz_id', '')::uuid,
    item->>'source_quiz_title',
    item->>'source_question_id',
    coalesce(nullif(item->>'subject', ''), 'Uncategorized'),
    nullif(item->>'theme', ''),
    item->'question_data',
    case
      when item->'last_answered_correctly' = 'null'::jsonb then null
      else (item->>'last_answered_correctly')::boolean
    end,
    coalesce((item->>'incorrect_count')::integer, 0),
    nullif(item->>'last_practiced_at', '')::timestamptz
  from jsonb_array_elements(p_bookmarks) as entries(item)
  on conflict (user_id, question_hash) do update set
    source_quiz_id = excluded.source_quiz_id,
    source_quiz_title = excluded.source_quiz_title,
    source_question_id = excluded.source_question_id,
    subject = bookmarked_questions.subject,
    theme = bookmarked_questions.theme,
    question_data = excluded.question_data,
    last_answered_correctly = coalesce(excluded.last_answered_correctly, bookmarked_questions.last_answered_correctly),
    incorrect_count = bookmarked_questions.incorrect_count + excluded.incorrect_count,
    last_practiced_at = coalesce(excluded.last_practiced_at, bookmarked_questions.last_practiced_at),
    updated_at = timezone('utc'::text, now());
$$;

-- Existing attempts can keep using the current quiz as a fallback.
alter table public.quiz_attempts
  add column if not exists quiz_data jsonb;

begin;

delete from public.quiz_attempts a
using (
  select
    id,
    row_number() over (
      partition by user_id, quiz_id
      order by completed_at desc, id desc
    ) as rn
  from public.quiz_attempts
) ranked
where a.id = ranked.id
  and ranked.rn > 1;

do $$
begin
  if not exists (
    select 1
    from pg_constraint
    where conname = 'quiz_attempts_user_quiz_unique'
      and conrelid = 'public.quiz_attempts'::regclass
  ) then
    alter table public.quiz_attempts
      add constraint quiz_attempts_user_quiz_unique unique (user_id, quiz_id);
  end if;
end;
$$;

commit;

alter table public.quizzes enable row level security;
alter table public.quiz_attempts enable row level security;
alter table public.bookmarked_questions enable row level security;

create policy "Users can manage their own quizzes"
  on public.quizzes for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

create policy "Users can manage their own attempts"
  on public.quiz_attempts for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

create policy "Users can manage their own bookmarks"
  on public.bookmarked_questions for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);
