# Current App Features

Prelims Quiz is a quiz app for uploading, taking, and reviewing multiple-choice quizzes. Quiz and attempt data are stored in Supabase when it is configured.

## Accounts and sessions

- Create an account and sign in with email and password using Supabase Auth.
- Account creation displays a confirmation message when email verification is required.
- Sign out from the app navigation.
- A local development auth-bypass option is available for development; it does not provide Supabase-backed persistence.

## Quiz setup and library

- Upload a structured JSON quiz. The app validates the title, questions, answer options, and correct answer before accepting it.
- Optionally provide question IDs and a topic tag. Existing `tag`, `topic`, and `microTheme` fields are accepted as the question's tag.
- Load the built-in sample quiz.
- Save quizzes to Supabase and select a saved quiz from the library.
- Choose a quiz timer in minutes before starting.

## Taking a quiz

- Answer multiple-choice questions and move between pages of up to 10 questions.
- Jump directly to a page and see which pages contain answered questions.
- Track answered-question progress.
- Submit the quiz manually or have it submitted when time expires.
- Confirm before exiting a quiz or submitting while questions remain unanswered.
- Save one completed attempt per quiz when Supabase and a saved quiz are available. Retaking overwrites the saved attempt.

## Past quizzes and latest attempts

- View saved quizzes and start or retake them.
- See the latest score, percentage, completion time, and date on each saved quiz.
- Review the latest attempt or retake a quiz. Retakes confirm that submitting will overwrite the saved attempt.
- Delete a saved quiz after confirmation. Its associated attempt is deleted with it.
- Attempts keep a quiz-data snapshot for review when one was saved with the attempt.

## Results and review

- View the saved score, percentage, correct answers, incorrect answers, unanswered questions, and time taken.
- Filter reviewed questions by answer status or by their topic tag.
- See the selected answer, correct answer, and question explanation.
- Open Google AI Mode with a generated question-analysis prompt.
- Show a warning if stored attempt data is invalid, differs from the available quiz data, or lacks a historical quiz snapshot.

## Current scope and limitations

- Question metadata supports one optional tag; there are no separate subject and theme fields.
- There is no bookmark or saved-question feature.
- The PYQ data files in [`src/data-pyq/`](./src/data-pyq/) are not currently connected to the app's quiz setup or quiz-taking screens. Their presence in the repository does not make them available as in-app quizzes.
- Supabase must be configured for account access and persistent quiz/attempt storage, except when using the local development auth bypass.

## Existing Supabase Database Schema

The current database has two application tables. Both are protected by row-level security so an authenticated user can manage only rows whose `user_id` matches their account. `auth.users` is managed by Supabase Auth.

### `public.quizzes`

Stores each user's uploaded or sample quiz. `quiz_data` contains the full quiz JSON, including its questions.

| Column | Type | Constraints / purpose |
| --- | --- | --- |
| `id` | `uuid` | Primary key; generated with `gen_random_uuid()` |
| `user_id` | `uuid` | Required; references `auth.users(id)`, cascades on user deletion |
| `title` | `text` | Required quiz title |
| `description` | `text` | Optional description |
| `question_count` | `integer` | Required question count |
| `quiz_data` | `jsonb` | Required full quiz data |
| `created_at` | `timestamp with time zone` | Required; defaults to the current UTC time |

### `public.quiz_attempts`

Stores only a user's latest completed attempt per quiz. The `(user_id, quiz_id)` pair is unique, and the `quiz_id` foreign key cascades on quiz deletion. `quiz_data` is an optional snapshot used to review the questions as they were at attempt time.

| Column | Type | Constraints / purpose |
| --- | --- | --- |
| `id` | `uuid` | Primary key; generated with `gen_random_uuid()` |
| `user_id` | `uuid` | Required; references `auth.users(id)`, cascades on user deletion |
| `quiz_id` | `uuid` | Required; references `quizzes(id)`, cascades on quiz deletion |
| `score` | `integer` | Required number of correct answers |
| `total_questions` | `integer` | Required total question count |
| `time_taken_seconds` | `integer` | Required elapsed time |
| `timer_limit_seconds` | `integer` | Required configured time limit |
| `user_answers` | `jsonb` | Required map of question indexes to selected option indexes |
| `quiz_data` | `jsonb` | Optional quiz snapshot for historical review |
| `auto_submitted` | `boolean` | Defaults to `false`; whether time expiry submitted the attempt |
| `completed_at` | `timestamp with time zone` | Defaults to the current UTC time |
| `(user_id, quiz_id)` | — | Unique; retakes update the existing attempt |

The migration in [`supabase.sql`](./supabase.sql) removes duplicate rows while keeping the most recent attempt per user and quiz, then adds the unique constraint. Back up attempt history first if older results need to be retained.

The current schema SQL from [`supabase.sql`](./supabase.sql):

```sql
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
```
