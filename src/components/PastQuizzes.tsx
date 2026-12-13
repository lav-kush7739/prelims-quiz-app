import { useEffect, useState } from 'react'
import { CalendarDays, History, Play, Trash2 } from 'lucide-react'
import { supabase } from '../lib/supabase'
import type { QuizAttempt, SavedQuiz } from '../types'

interface Props {
  quizzes: SavedQuiz[]
  onRefresh: () => void
  onRetake: (quiz: SavedQuiz) => void
  onReview: (attempt: QuizAttempt) => void
}

export function PastQuizzes({ quizzes, onRefresh, onRetake, onReview }: Props) {
  const [attempts, setAttempts] = useState<QuizAttempt[]>([])
  const [loading, setLoading] = useState(true)

  async function loadAttempts() {
    if (!supabase) {
      setLoading(false)
      return
    }
    setLoading(true)
    const [attemptResponse, quizResponse] = await Promise.all([
      supabase.from('quiz_attempts').select('*').order('completed_at', { ascending: false }),
      supabase.from('quizzes').select('id,title,quiz_data'),
    ])
    if (!attemptResponse.error && !quizResponse.error) {
      const quizMap = new Map(
        (quizResponse.data ?? []).map((quiz) => [quiz.id, { title: quiz.title, quiz_data: quiz.quiz_data }]),
      )
      setAttempts(
        (attemptResponse.data ?? []).map((attempt) => {
          const quiz = quizMap.get(attempt.quiz_id)
          return {
            ...attempt,
            quiz_title: quiz?.title ?? 'Deleted quiz',
            quiz_data: quiz?.quiz_data,
          }
        }),
      )
    }
    setLoading(false)
  }

  useEffect(() => {
    void loadAttempts()
  }, [quizzes])

  async function deleteQuiz(id: string) {
    if (!window.confirm('Delete this quiz and all of its attempt history?')) return
    if (!supabase) return
    const { error } = await supabase.from('quizzes').delete().eq('id', id)
    if (!error) onRefresh()
  }

  function displayDate(value: string) {
    return new Intl.DateTimeFormat('en', { dateStyle: 'medium', timeStyle: 'short' }).format(new Date(value))
  }

  return (
    <div className="mx-auto max-w-6xl px-5 py-8 lg:px-8">
      <div className="mb-8">
        <p className="text-sm font-bold uppercase tracking-[0.18em] text-brand">Library</p>
        <h1 className="mt-2 text-3xl font-bold text-ink">Past quizzes</h1>
      </div>

      <section>
        <h2 className="mb-4 flex items-center gap-2 text-lg font-bold"><CalendarDays size={20} className="text-brand" /> Saved quizzes</h2>
        {quizzes.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-8 text-center text-slate-500">No saved quizzes yet.</div>
        ) : (
          <div className="grid gap-4 md:grid-cols-2">
            {quizzes.map((quiz) => (
              <article key={quiz.id} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
                <h3 className="font-bold text-ink">{quiz.title}</h3>
                <p className="mt-1 text-sm text-slate-500">{quiz.question_count} questions &middot; Uploaded {displayDate(quiz.created_at)}</p>
                <div className="mt-5 flex gap-2">
                  <button type="button" onClick={() => onRetake(quiz)} className="flex items-center gap-2 rounded-lg bg-brand px-3 py-2 text-sm font-bold text-white">
                    <Play size={15} /> Start / retake
                  </button>
                  <button type="button" onClick={() => void deleteQuiz(quiz.id)} className="flex items-center gap-2 rounded-lg border border-red-200 px-3 py-2 text-sm font-bold text-red-600">
                    <Trash2 size={15} /> Delete
                  </button>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>

      <section className="mt-10">
        <h2 className="mb-4 flex items-center gap-2 text-lg font-bold"><History size={20} className="text-brand" /> Attempt history</h2>
        {loading ? (
          <div className="rounded-2xl bg-white p-8 text-center text-slate-500">Loading attempts...</div>
        ) : attempts.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-8 text-center text-slate-500">No completed attempts yet.</div>
        ) : (
          <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white">
            {attempts.map((attempt) => (
              <div key={attempt.id} className="flex flex-col gap-4 border-b border-slate-100 p-5 last:border-0 md:flex-row md:items-center md:justify-between">
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="font-bold text-ink">{attempt.quiz_title}</h3>
                    {attempt.auto_submitted && <span className="rounded-full bg-amber-100 px-2 py-1 text-xs font-bold text-amber-700">Auto-submitted</span>}
                  </div>
                  <p className="mt-1 text-sm text-slate-500">
                    {attempt.score} / {attempt.total_questions} ({attempt.total_questions ? Math.round((attempt.score / attempt.total_questions) * 100) : 0}%) &middot; {attempt.time_taken_seconds}s &middot; {displayDate(attempt.completed_at)}
                  </p>
                </div>
                <button
                  type="button"
                  disabled={!attempt.quiz_data}
                  onClick={() => onReview(attempt)}
                  className="rounded-lg border border-brand px-3 py-2 text-sm font-bold text-brand disabled:cursor-not-allowed disabled:opacity-40"
                >
                  Review solutions
                </button>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  )
}
