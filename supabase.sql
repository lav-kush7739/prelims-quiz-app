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
  completed_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- Existing attempts can keep using the current quiz as a fallback.
alter table public.quiz_attempts
  add column if not exists quiz_data jsonb;

alter table public.quizzes enable row level security;
alter table public.quiz_attempts enable row level security;

create policy "Users can manage their own quizzes"
  on public.quizzes for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

create policy "Users can manage their own attempts"
  on public.quiz_attempts for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);
