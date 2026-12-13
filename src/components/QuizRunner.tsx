import { useEffect, useRef, useState } from 'react'
import { ChevronLeft, ChevronRight, Clock3, Send } from 'lucide-react'
import { supabase } from '../lib/supabase'
import type { QuizAttempt, QuizData } from '../types'

interface Props {
  quiz: QuizData
  quizId: string | null
  userId: string
  timerLimit: number
  onFinished: (attempt: QuizAttempt, quiz: QuizData, autoSubmitted: boolean) => void
  onExit: () => void
}

function formatClock(seconds: number) {
  const hours = Math.floor(seconds / 3600)
  const minutes = Math.floor((seconds % 3600) / 60)
  const secs = seconds % 60
  return hours
    ? `${String(hours).padStart(2, '0')}:${String(minutes).padStart(2, '0')}:${String(secs).padStart(2, '0')}`
    : `${String(minutes).padStart(2, '0')}:${String(secs).padStart(2, '0')}`
}

export function QuizRunner({ quiz, quizId, userId, timerLimit, onFinished, onExit }: Props) {
  const [remaining, setRemaining] = useState(timerLimit)
  const [page, setPage] = useState(0)
  const [answers, setAnswers] = useState<Record<string, number>>({})
  const [showSubmit, setShowSubmit] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const submittedRef = useRef(false)
  const answersRef = useRef<Record<string, number>>({})
  const startedAt = useRef(Date.now())
  const pageSize = 10
  const pageCount = Math.ceil(quiz.questions.length / pageSize)
  const start = page * pageSize
  const visibleQuestions = quiz.questions.slice(start, start + pageSize)
  const answeredCount = Object.keys(answers).length

  async function submitAttempt(autoSubmitted: boolean) {
    if (submittedRef.current) return
    submittedRef.current = true
    setSubmitting(true)
    const elapsed = Math.min(timerLimit, Math.max(0, Math.round((Date.now() - startedAt.current) / 1000)))
    const submittedAnswers = answersRef.current
    let score = 0
    quiz.questions.forEach((question, index) => {
      if (submittedAnswers[String(index)] === question.correctIndex) score += 1
    })

    let savedId: string | null = null
    if (supabase && quizId) {
      const { data, error } = await supabase
        .from('quiz_attempts')
        .insert({
          user_id: userId,
          quiz_id: quizId,
          score,
          total_questions: quiz.questions.length,
          time_taken_seconds: elapsed,
          timer_limit_seconds: timerLimit,
          user_answers: submittedAnswers,
          auto_submitted: autoSubmitted,
        })
        .select()
        .single()
      if (!error && data) savedId = data.id
    }

    onFinished(
      {
        id: savedId ?? `local-${Date.now()}`,
        quiz_id: quizId ?? 'local',
        score,
        total_questions: quiz.questions.length,
        time_taken_seconds: elapsed,
        timer_limit_seconds: timerLimit,
        user_answers: submittedAnswers,
        auto_submitted: autoSubmitted,
        completed_at: new Date().toISOString(),
        quiz_title: quiz.title,
        quiz_data: quiz,
      },
      quiz,
      autoSubmitted,
    )
  }

  useEffect(() => {
    const interval = window.setInterval(() => {
      setRemaining((value) => {
        if (value <= 1) {
          window.clearInterval(interval)
          void submitAttempt(true)
          return 0
        }
        return value - 1
      })
    }, 1000)
    return () => window.clearInterval(interval)
  }, [])

  function chooseAnswer(questionIndex: number, optionIndex: number) {
    setAnswers((current) => {
      const next = { ...current, [String(questionIndex)]: optionIndex }
      answersRef.current = next
      return next
    })
  }

  function pageAnswered(pageIndex: number) {
    const first = pageIndex * pageSize
    let answered = 0
    for (let index = first; index < Math.min(first + pageSize, quiz.questions.length); index += 1) {
      if (answers[String(index)] !== undefined) answered += 1
    }
    return answered
  }

  const unanswered = quiz.questions.length - answeredCount

  function requestSubmit() {
    if (unanswered > 0) setShowSubmit(true)
    else void submitAttempt(false)
  }

  return (
    <main className="min-h-screen bg-canvas">
      <header className="sticky top-0 z-20 border-b border-slate-200 bg-white/95 backdrop-blur">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-5 py-4 lg:px-8">
          <div>
            <button type="button" onClick={onExit} className="text-xs font-bold text-slate-400 hover:text-brand">Exit quiz</button>
            <h1 className="mt-1 text-lg font-bold text-ink">{quiz.title}</h1>
          </div>
          <div className="flex items-center gap-3">
            <div className="hidden rounded-lg bg-slate-100 px-3 py-2 text-sm font-semibold text-slate-600 sm:block">
              Answered: {answeredCount} / {quiz.questions.length}
            </div>
            <div
              className={`flex items-center gap-2 rounded-lg px-4 py-2 font-bold ${
                remaining <= 30 ? 'timer-danger bg-red-100 text-red-700' : 'bg-indigo-50 text-brand'
              }`}
            >
              <Clock3 size={18} />
              {formatClock(remaining)}
            </div>
          </div>
        </div>
      </header>

      <div className="mx-auto max-w-6xl px-5 py-6 lg:px-8">
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
          <p className="text-sm font-bold text-slate-500">Page {page + 1} of {pageCount}</p>
          <div className="flex flex-wrap gap-2">
            {Array.from({ length: pageCount }, (_, index) => (
              <button
                key={index}
                type="button"
                onClick={() => setPage(index)}
                className={`relative grid h-9 w-9 place-items-center rounded-lg text-sm font-bold ${
                  index === page ? 'bg-brand text-white' : 'border border-slate-200 bg-white text-slate-600'
                }`}
              >
                {index + 1}
                {pageAnswered(index) > 0 && (
                  <span className="absolute -right-1 -top-1 h-2.5 w-2.5 rounded-full border-2 border-white bg-emerald-500" />
                )}
              </button>
            ))}
          </div>
        </div>

        <div className="space-y-4">
          {visibleQuestions.map((question, visibleIndex) => {
            const questionIndex = start + visibleIndex
            return (
              <section key={String(questionIndex)} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm md:p-6">
                <h2 className="whitespace-pre-wrap text-base font-bold leading-7 text-ink md:text-lg">
                  <span className="mr-2 text-brand">Q{questionIndex + 1}.</span>{question.question}
                </h2>
                <div className="mt-4 grid gap-2 md:grid-cols-2">
                  {question.options.map((option, optionIndex) => (
                    <label
                      key={optionIndex}
                      className={`flex cursor-pointer items-center gap-3 rounded-xl border px-4 py-3 transition ${
                        answers[String(questionIndex)] === optionIndex
                          ? 'border-brand bg-indigo-50'
                          : 'border-slate-200 hover:border-indigo-300'
                      }`}
                    >
                      <input
                        type="radio"
                        name={`question-${questionIndex}`}
                        checked={answers[String(questionIndex)] === optionIndex}
                        onChange={() => chooseAnswer(questionIndex, optionIndex)}
                        className="h-4 w-4 accent-[#635bff]"
                      />
                      <span className="whitespace-pre-wrap text-sm font-medium text-slate-700">{option}</span>
                    </label>
                  ))}
                </div>
              </section>
            )
          })}
        </div>

        <div className="mt-6 flex items-center justify-between">
          <button
            type="button"
            disabled={page === 0}
            onClick={() => setPage((value) => value - 1)}
            className="flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-3 font-bold text-slate-700 disabled:opacity-40"
          >
            <ChevronLeft size={18} /> Previous
          </button>
          {page < pageCount - 1 ? (
            <button
              type="button"
              onClick={() => setPage((value) => value + 1)}
              className="flex items-center gap-2 rounded-xl bg-brand px-5 py-3 font-bold text-white"
            >
              Next <ChevronRight size={18} />
            </button>
          ) : (
            <button
              type="button"
              onClick={requestSubmit}
              disabled={submitting}
              className="flex items-center gap-2 rounded-xl bg-emerald-600 px-5 py-3 font-bold text-white"
            >
              <Send size={18} /> Submit quiz
            </button>
          )}
        </div>
      </div>

      {showSubmit && (
        <div className="fixed inset-0 z-50 grid place-items-center bg-slate-950/40 px-5">
          <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl">
            <h2 className="text-xl font-bold text-ink">Submit unfinished quiz?</h2>
            <p className="mt-2 text-slate-600">{unanswered} question{unanswered === 1 ? '' : 's'} remain unanswered.</p>
            <div className="mt-6 flex justify-end gap-3">
              <button type="button" onClick={() => setShowSubmit(false)} className="rounded-xl border border-slate-200 px-4 py-2 font-bold">
                Keep answering
              </button>
              <button type="button" onClick={() => void submitAttempt(false)} className="rounded-xl bg-emerald-600 px-4 py-2 font-bold text-white">
                Submit anyway
              </button>
            </div>
          </div>
        </div>
      )}
    </main>
  )
}
