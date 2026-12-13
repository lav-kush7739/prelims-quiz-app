import { useMemo, useState } from 'react'
import { ArrowLeft, Check, CircleHelp, ExternalLink, X } from 'lucide-react'
import type { QuizAttempt, QuizData } from '../types'
import { openGemini } from '../utils/geminiLink'

interface Props {
  attempt: QuizAttempt
  quiz: QuizData
  autoSubmitted: boolean
  onBack: () => void
}

type Filter = 'all' | 'correct' | 'incorrect' | 'unattempted'

export function formatDuration(seconds: number) {
  const minutes = Math.floor(seconds / 60)
  const secs = seconds % 60
  return `${minutes}:${String(secs).padStart(2, '0')}`
}

export function QuizResults({ attempt, quiz, autoSubmitted, onBack }: Props) {
  const [filter, setFilter] = useState<Filter>('all')
  const [toast, setToast] = useState('')

  const rows = useMemo(
    () => quiz.questions.map((question, index) => {
      const selected = attempt.user_answers[String(index)]
      const status =
        selected === undefined ? 'unattempted' : selected === question.correctIndex ? 'correct' : 'incorrect'
      return { question, index, selected, status }
    }),
    [attempt.user_answers, quiz.questions],
  )

  const correct = rows.filter((row) => row.status === 'correct').length
  const incorrect = rows.filter((row) => row.status === 'incorrect').length
  const unattempted = rows.filter((row) => row.status === 'unattempted').length
  const percentage = rows.length ? Math.round((correct / rows.length) * 100) : 0
  const filtered = rows.filter((row) => filter === 'all' || row.status === filter)

  async function explain(question: typeof rows[number]['question']) {
    try {
      await openGemini(question)
      setToast('Prompt copied to clipboard! Paste in Gemini if not auto-filled.')
      window.setTimeout(() => setToast(''), 4000)
    } catch {
      setToast('Could not copy the prompt. Please allow clipboard access.')
      window.setTimeout(() => setToast(''), 4000)
    }
  }

  return (
    <main className="min-h-screen bg-canvas">
      <div className="mx-auto max-w-5xl px-5 py-8 lg:px-8">
        <button type="button" onClick={onBack} className="flex items-center gap-2 text-sm font-bold text-slate-500 hover:text-brand">
          <ArrowLeft size={17} /> Back to dashboard
        </button>

        {autoSubmitted && (
          <div className="mt-5 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 font-bold text-amber-800">
            Time&apos;s up! Your quiz was automatically submitted.
          </div>
        )}

        <section className="mt-5 rounded-2xl bg-ink p-6 text-white shadow-card md:p-8">
          <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
            <div>
              <p className="text-sm font-semibold text-indigo-300">Score summary</p>
              <h1 className="mt-2 text-3xl font-bold">{quiz.title}</h1>
            </div>
            <div className="text-left md:text-right">
              <p className="text-5xl font-bold">{percentage}%</p>
              <p className="mt-1 text-slate-300">{correct} / {rows.length} correct</p>
            </div>
          </div>
          <div className="mt-7 grid grid-cols-2 gap-3 md:grid-cols-4">
            {[
              ['Correct', correct, 'text-emerald-300'],
              ['Incorrect', incorrect, 'text-red-300'],
              ['Unattempted', unattempted, 'text-amber-300'],
              ['Time taken', formatDuration(attempt.time_taken_seconds), 'text-indigo-300'],
            ].map(([label, value, color]) => (
              <div key={String(label)} className="rounded-xl bg-white/10 px-4 py-3">
                <p className={`text-xl font-bold ${color}`}>{value}</p>
                <p className="mt-1 text-xs text-slate-300">{label}</p>
              </div>
            ))}
          </div>
        </section>

        <div className="mt-7 flex flex-wrap gap-2">
          {(['all', 'correct', 'incorrect', 'unattempted'] as Filter[]).map((item) => (
            <button
              key={item}
              type="button"
              onClick={() => setFilter(item)}
              className={`rounded-lg px-4 py-2 text-sm font-bold capitalize ${
                filter === item ? 'bg-brand text-white' : 'border border-slate-200 bg-white text-slate-600'
              }`}
            >
              {item === 'all' ? 'All questions' : item}
            </button>
          ))}
        </div>

        <div className="mt-5 space-y-4">
          {filtered.map(({ question, index, selected, status }) => (
            <article key={index} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm md:p-6">
              <div className="flex items-start justify-between gap-3">
                <h2 className="text-base font-bold leading-7 text-ink md:text-lg">
                  <span className="mr-2 text-brand">Q{index + 1}.</span>{question.question}
                </h2>
                {status === 'correct' && <Check className="shrink-0 text-emerald-600" />}
                {status === 'incorrect' && <X className="shrink-0 text-red-600" />}
                {status === 'unattempted' && <CircleHelp className="shrink-0 text-amber-500" />}
              </div>
              <div className="mt-4 grid gap-2">
                {question.options.map((option, optionIndex) => {
                  const isSelected = selected === optionIndex
                  const isCorrect = optionIndex === question.correctIndex
                  return (
                    <div
                      key={optionIndex}
                      className={`flex items-center justify-between rounded-xl border px-4 py-3 text-sm ${
                        isCorrect
                          ? 'border-emerald-300 bg-emerald-50 text-emerald-900'
                          : isSelected
                            ? 'border-red-300 bg-red-50 text-red-900'
                            : 'border-slate-200 text-slate-600'
                      }`}
                    >
                      <span>{option}</span>
                      <span className="flex gap-2">
                        {isSelected && <span className="rounded-md bg-white/70 px-2 py-0.5 text-xs font-bold">Your answer</span>}
                        {isCorrect && <span className="rounded-md bg-emerald-600 px-2 py-0.5 text-xs font-bold text-white">Correct</span>}
                      </span>
                    </div>
                  )
                })}
              </div>
              <div className="mt-5 rounded-xl bg-slate-50 p-4">
                <p className="text-sm font-bold text-ink">Explanation</p>
                <p className="mt-2 text-sm leading-6 text-slate-600">{question.explanation}</p>
                <button
                  type="button"
                  onClick={() => void explain(question)}
                  className="mt-4 flex items-center gap-2 rounded-lg bg-brand px-4 py-2 text-sm font-bold text-white"
                >
                  Explain More &amp; Current Affairs on Google Gemini <ExternalLink size={15} />
                </button>
              </div>
            </article>
          ))}
        </div>
      </div>

      {toast && (
        <div className="fixed bottom-5 left-1/2 z-50 -translate-x-1/2 rounded-xl bg-ink px-5 py-3 text-sm font-semibold text-white shadow-xl">
          {toast}
        </div>
      )}
    </main>
  )
}
