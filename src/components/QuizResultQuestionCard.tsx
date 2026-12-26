import { Bookmark, Check, CircleHelp, ExternalLink, X } from 'lucide-react'
import type { MasteryStatus, QuizQuestion } from '../types'

type Status = 'correct' | 'incorrect' | 'unattempted'

interface Props {
  question: QuizQuestion
  questionNumber: number
  selected?: number
  status: Status
  onExplain: (question: QuizQuestion) => void
  bookmarked: boolean
  bookmarkPending?: boolean
  onToggleBookmark: () => void
  masteryStatus?: MasteryStatus
  onMasteryChange?: (status: MasteryStatus) => void
}

export function QuizResultQuestionCard({
  question,
  questionNumber,
  selected,
  status,
  onExplain,
  bookmarked,
  bookmarkPending = false,
  onToggleBookmark,
  masteryStatus,
  onMasteryChange,
}: Props) {
  return (
    <article className="rounded-xl border border-line bg-ink p-5 shadow-card md:p-6">
      <div className="flex items-start justify-between gap-3">
        <h2 className="whitespace-pre-wrap text-base font-semibold leading-[1.6] text-zinc-100 md:text-[17px]">
          <span className="mr-2 text-brand">Q{questionNumber}.</span>
          {question.tag?.trim() && (
            <span className="mr-2 inline-block rounded-md border border-blue-400/10 bg-blue-500/15 px-2 py-0.5 align-middle text-xs font-bold text-blue-300">
              {question.tag.trim()}
            </span>
          )}
          {question.question}
        </h2>
        <div className="flex shrink-0 items-center gap-2">
          <button type="button" onClick={onToggleBookmark} aria-pressed={bookmarked} disabled={bookmarkPending}
            aria-label={bookmarked ? 'Remove bookmark' : 'Bookmark question'}
            className={`rounded-lg border p-2 ${bookmarked ? 'border-brand bg-brand/10 text-brand' : 'border-line text-muted hover:text-brand'}`}>
            <Bookmark size={18} fill={bookmarked ? 'currentColor' : 'none'} />
          </button>
          {status === 'correct' && <Check className="text-emerald-600" />}
          {status === 'incorrect' && <X className="text-red-600" />}
          {status === 'unattempted' && <CircleHelp className="text-amber-500" />}
        </div>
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
        {masteryStatus && onMasteryChange && (
          <label className="mb-3 block text-xs font-bold text-muted">Mastery
            <select value={masteryStatus} onChange={(event) => onMasteryChange(event.target.value as MasteryStatus)}
              className="ml-2 rounded-md border border-line bg-ink px-2 py-1 text-zinc-100">
              <option value="saved">Saved</option><option value="reviewed">Reviewed</option><option value="mastered">Mastered</option>
            </select>
          </label>
        )}
        <p className="text-sm font-bold text-zinc-100">Explanation</p>
        <p className="mt-2 text-sm leading-6 text-muted">{question.explanation}</p>
        <button
          type="button"
          onClick={() => onExplain(question)}
          className="mt-4 flex items-center gap-2 rounded-lg border border-brand/40 bg-brand/10 px-4 py-2 text-sm font-bold text-brand hover:bg-brand/20"
        >
          Explain More &amp; Current Affairs in Google AI Mode <ExternalLink size={15} />
        </button>
      </div>
    </article>
  )
}
