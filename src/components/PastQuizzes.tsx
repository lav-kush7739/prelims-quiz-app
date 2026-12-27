import { useCallback, useEffect, useState } from 'react'
import { CalendarDays, Eye, Play, Trash2 } from 'lucide-react'
import { ConfirmationModal } from './ConfirmationModal'
import { supabase } from '../lib/supabase'
import type { QuizAttempt, SavedQuiz } from '../types'

interface Props {
  quizzes: SavedQuiz[]
  onRefresh: () => void
  onStartQuiz: (quiz: SavedQuiz, timerSeconds: number, initialAnswers: Record<string, number>) => void
  onReview: (attempt: QuizAttempt) => void
}

export function PastQuizzes({ quizzes, onRefresh, onStartQuiz, onReview }: Props) {
  const [attempts, setAttempts] = useState<Map<string, QuizAttempt>>(new Map())
  const [loading, setLoading] = useState(Boolean(supabase))
  const [quizToDelete, setQuizToDelete] = useState<SavedQuiz | null>(null)
  const [quizToRetake, setQuizToRetake] = useState<SavedQuiz | null>(null)
  const [retakeTimerMinutes, setRetakeTimerMinutes] = useState('10')
  const [deleteError, setDeleteError] = useState('')
  const [attemptLoadError, setAttemptLoadError] = useState('')
  const parsedRetakeTimerMinutes = Number(retakeTimerMinutes)
  const retakeTimerSeconds = parsedRetakeTimerMinutes * 60
  const retakeTimerValid = retakeTimerMinutes.trim() !== ''
    && Number.isSafeInteger(parsedRetakeTimerMinutes)
    && parsedRetakeTimerMinutes >= 1

  const loadAttempts = useCallback(async () => {
    if (!supabase) return
    try {
      const { data, error } = await supabase.from('quiz_attempts').select('*')
      if (error) throw error
      setAttemptLoadError('')
      const quizMap = new Map(quizzes.map((quiz) => [quiz.id, quiz]))
      setAttempts(new Map((data ?? []).map((attempt): [string, QuizAttempt] => {
        const quiz = quizMap.get(attempt.quiz_id)
        return [attempt.quiz_id, {
          ...attempt,
          quiz_title: quiz?.title ?? 'Deleted quiz',
          quiz_data: attempt.quiz_data ?? quiz?.quiz_data,
          quiz_data_is_snapshot: Boolean(attempt.quiz_data),
        }]
      })))
    } catch (error) {
      setAttemptLoadError(error instanceof Error ? error.message : 'The latest attempts could not be loaded.')
    } finally {
      setLoading(false)
    }
  }, [quizzes])

  useEffect(() => {
    void loadAttempts()
  }, [loadAttempts])

  async function deleteQuiz() {
    if (!quizToDelete) return
    const quizId = quizToDelete.id
    setQuizToDelete(null)
    setDeleteError('')
    if (!supabase) {
      setDeleteError('Supabase is unavailable. The quiz was not deleted.')
      return
    }
    const { error } = await supabase.from('quizzes').delete().eq('id', quizId)
    if (error) {
      setDeleteError(error.message)
      return
    }
    onRefresh()
  }

  function displayDate(value: string) {
    return new Intl.DateTimeFormat('en', { dateStyle: 'medium', timeStyle: 'short' }).format(new Date(value))
  }

  function displayAttemptDate(value: string) {
    return new Intl.DateTimeFormat('en', { month: 'short', day: 'numeric' }).format(new Date(value))
  }

  function displayDuration(seconds: number) {
    const hours = Math.floor(seconds / 3600)
    const minutes = Math.floor((seconds % 3600) / 60)
    const remainingSeconds = seconds % 60
    return hours
      ? `${hours}h ${minutes}m ${remainingSeconds}s`
      : minutes
        ? `${minutes}m ${remainingSeconds}s`
        : `${remainingSeconds}s`
  }

  return (
    <div className="mx-auto max-w-6xl px-5 py-8 lg:px-8">
      <div className="mb-8">
        <p className="text-sm font-bold uppercase tracking-[0.18em] text-brand">Library</p>
        <h1 className="mt-2 text-3xl font-bold text-zinc-100">Past quizzes</h1>
      </div>
      {deleteError && (
        <p role="alert" className="mb-5 rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-100">
          Could not delete quiz: {deleteError}
        </p>
      )}

      <section>
        <h2 className="mb-4 flex items-center gap-2 text-lg font-bold"><CalendarDays size={20} className="text-brand" /> Saved quizzes</h2>
        {quizzes.length === 0 ? (
          <div className="rounded-xl border border-dashed border-interactive bg-ink p-8 text-center text-muted">Uploaded JSONs you save will appear here for quick replay.</div>
        ) : (
          <div className="grid gap-4 md:grid-cols-2">
            {quizzes.map((quiz) => {
              const attempt = attempts.get(quiz.id)
              return (
                <article key={quiz.id} className="rounded-xl border border-line bg-ink p-5 shadow-card">
                  <h3 className="font-bold text-zinc-100">{quiz.title}</h3>
                  <p className="mt-1 text-sm text-muted">{quiz.question_count} questions &middot; Uploaded {displayDate(quiz.created_at)}</p>
                  {loading ? (
                    <p className="mt-5 text-sm text-muted">Loading latest attempt...</p>
                  ) : attemptLoadError ? (
                    <p role="alert" className="mt-5 text-sm text-red-300">Could not load attempt: {attemptLoadError}</p>
                  ) : attempt ? (
                    <p className="mt-5 text-sm text-muted">
                      Last score: {attempt.score}/{attempt.total_questions}
                      {' '}({attempt.total_questions
                        ? Math.round((attempt.score / attempt.total_questions) * 100)
                        : 0}%)
                      {' '}&middot; {displayDuration(attempt.time_taken_seconds)}
                      {' '}&middot; {displayAttemptDate(attempt.completed_at)}
                      {attempt.auto_submitted && <span className="ml-2 text-amber-300">Auto-submitted</span>}
                    </p>
                  ) : (
                    <p className="mt-5 text-sm text-muted">Not attempted yet</p>
                  )}
                  <div className="mt-4 flex flex-wrap gap-2">
                    {attempt && !loading && !attemptLoadError && (
                      <button
                        type="button"
                        disabled={!attempt.quiz_data}
                        onClick={() => onReview(attempt)}
                        className="flex items-center gap-2 rounded-lg border border-brand px-3 py-2 text-sm font-bold text-brand disabled:cursor-not-allowed disabled:opacity-40"
                      >
                        <Eye size={15} /> Review Last Attempt
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => {
                        if (attempt) {
                          setRetakeTimerMinutes(String(attempt.timer_limit_seconds / 60))
                          setQuizToRetake(quiz)
                        } else {
                          onStartQuiz(quiz, 600, {})
                        }
                      }}
                      disabled={loading || Boolean(attemptLoadError)}
                      className="flex items-center gap-2 rounded-lg bg-brand px-3 py-2 text-sm font-bold text-zinc-950 disabled:cursor-not-allowed disabled:opacity-40"
                    >
                      <Play size={15} /> {attempt ? 'Retake' : 'Start Quiz'}
                    </button>
                    <button type="button" onClick={() => setQuizToDelete(quiz)} className="flex items-center gap-2 rounded-lg border border-red-200 px-3 py-2 text-sm font-bold text-red-600">
                      <Trash2 size={15} /> Delete
                    </button>
                  </div>
                </article>
              )
            })}
          </div>
        )}
      </section>

      <ConfirmationModal
        open={quizToRetake !== null}
        title="Retake quiz?"
        message={`Submitting will overwrite your previous saved attempt for "${quizToRetake?.title ?? ''}".`}
        cancelLabel="Cancel"
        confirmLabel="Retake quiz"
        confirmDisabled={!retakeTimerValid}
        onCancel={() => setQuizToRetake(null)}
        onConfirm={() => {
          if (quizToRetake) {
            onStartQuiz(quizToRetake, retakeTimerSeconds, attempts.get(quizToRetake.id)?.user_answers ?? {})
          }
          setQuizToRetake(null)
        }}
      >
        <label className="mt-5 block text-sm font-bold text-zinc-300">
          Quiz timer (in minutes)
          <input
            type="number"
            min={1}
            step={1}
            value={retakeTimerMinutes}
            onChange={(event) => setRetakeTimerMinutes(event.target.value)}
            className="mt-2 w-full rounded-xl border border-interactive bg-[#171A2C] px-4 py-3 text-zinc-100 [color-scheme:dark] outline-none focus:border-brand focus:ring-4 focus:ring-brand/10"
          />
        </label>
        <p className={`mt-2 text-sm ${retakeTimerValid ? 'text-muted' : 'text-red-400'}`}>
          {retakeTimerValid ? 'The previous attempt timer is prefilled; change it if needed.' : 'Enter a positive whole number of at least 1 minute.'}
        </p>
      </ConfirmationModal>
      <ConfirmationModal
        open={quizToDelete !== null}
        title="Delete quiz?"
        message={`Delete "${quizToDelete?.title ?? ''}" and its saved attempt? This cannot be undone.`}
        cancelLabel="Keep quiz"
        confirmLabel="Delete quiz"
        onCancel={() => setQuizToDelete(null)}
        onConfirm={() => void deleteQuiz()}
      />
    </div>
  )
}
