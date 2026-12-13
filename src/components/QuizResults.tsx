import { useEffect, useMemo, useState } from 'react'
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

  useEffect(() => {
    window.scrollTo({ top: 0, left: 0, behavior: 'instant' })
  }, [attempt.id])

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
    } catch (error) {
      console.error('Could not copy the prompt to the clipboard.', error)
    }
  }

  return (
    <main className="min-h-screen bg-canvas">
      <div className="mx-auto max-w-[820px] px-5 py-8 lg:px-8">
        <button type="button" onClick={onBack} className="flex items-center gap-2 text-sm font-bold text-muted hover:text-brand">
          <ArrowLeft size={17} /> Back to dashboard
        </button>

        {autoSubmitted && (
          <div className="mt-5 rounded-xl border border-amber-500/30 bg-amber-500/10 px-4 py-3 font-bold text-amber-200">
            Time&apos;s up! Your quiz was automatically submitted.
          </div>
        )}

        <section className="mt-5 rounded-xl border border-line bg-ink p-6 text-white shadow-card md:p-8">
          <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
            <div>
              <p className="text-sm font-semibold text-brand">Score summary</p>
              <h1 className="mt-2 text-3xl font-bold">{quiz.title}</h1>
            </div>
            <div className="text-left md:text-right">
              <p className="text-5xl font-bold">{percentage}%</p>
              <p className="mt-1 text-muted">{correct} / {rows.length} correct</p>
            </div>
          </div>
          <div className="mt-7 grid grid-cols-2 gap-3 md:grid-cols-4">
            {[
              ['Correct', correct, 'text-emerald-300'],
              ['Incorrect', incorrect, 'text-red-300'],
              ['Unattempted', unattempted, 'text-amber-300'],
              ['Time taken', formatDuration(attempt.time_taken_seconds), 'text-indigo-300'],
            ].map(([label, value, color]) => (
              <div key={String(label)} className="rounded-xl border border-line bg-surface px-4 py-3">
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
                filter === item ? 'bg-brand text-zinc-950' : 'border border-line bg-surface text-zinc-300 hover:border-interactive'
              }`}
            >
              {item === 'all' ? 'All questions' : item}
            </button>
          ))}
        </div>

        <div className="mt-5 space-y-4">
          {filtered.map(({ question, index, selected, status }) => (
            <article key={index} className="rounded-xl border border-line bg-ink p-5 shadow-card md:p-6">
              <div className="flex items-start justify-between gap-3">
                <h2 className="whitespace-pre-wrap text-base font-semibold leading-[1.6] text-zinc-100 md:text-[17px]">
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
                          ? 'border-emerald-500/40 bg-emerald-500/10 text-emerald-200'
                          : isSelected
                            ? 'border-red-500/40 bg-red-500/10 text-red-200'
                            : 'border-line bg-surface text-zinc-300'
                      }`}
                    >
                      <span className="whitespace-pre-wrap">{option}</span>
                      <span className="flex gap-2">
                        {isSelected && <span className="rounded-md border border-line bg-ink px-2 py-0.5 text-xs font-bold text-zinc-300">Your answer</span>}
                        {isCorrect && <span className="rounded-md bg-emerald-600 px-2 py-0.5 text-xs font-bold text-white">Correct</span>}
                      </span>
                    </div>
                  )
                })}
              </div>
              <div className="mt-5 rounded-xl border border-line bg-surface p-4">
                <p className="text-sm font-bold text-zinc-100">Explanation</p>
                <p className="mt-2 text-sm leading-6 text-muted">{question.explanation}</p>
                <button
                  type="button"
                  onClick={() => void explain(question)}
                  className="mt-4 flex items-center gap-2 rounded-lg border border-brand/40 bg-brand/10 px-4 py-2 text-sm font-bold text-brand hover:bg-brand/20"
                >
                  Explain More &amp; Current Affairs in Google AI Mode <ExternalLink size={15} />
                </button>
              </div>
            </article>
          ))}
        </div>
      </div>

    </main>
  )
}
