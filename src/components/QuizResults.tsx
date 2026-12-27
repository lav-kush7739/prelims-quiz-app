import { useEffect, useMemo, useRef, useState } from 'react'
import { ArrowLeft } from 'lucide-react'
import { bookmarkKey, loadBookmarks, removeBookmark, saveBookmarks, toBookmarkInput, updateBookmarkMetadata } from '../lib/bookmarks'
import type { BookmarkedQuestion, MasteryStatus, QuizAttempt, QuizData, QuizQuestion } from '../types'
import { openGemini } from '../utils/geminiLink'
import { validateQuizJson } from '../utils/jsonValidator'
import { QuizResultFilters, type ResultFilter } from './QuizResultFilters'
import { QuizResultQuestionCard } from './QuizResultQuestionCard'

interface Props {
  attempt: QuizAttempt
  quiz: QuizData
  autoSubmitted: boolean
  userId: string
  practiceBookmarks?: BookmarkedQuestion[]
  onBack: () => void
}

export function formatDuration(seconds: number) {
  if (!Number.isFinite(seconds) || seconds < 0) return '0:00'
  const wholeSeconds = Math.floor(seconds)
  const minutes = Math.floor(wholeSeconds / 60)
  const secs = wholeSeconds % 60
  return `${minutes}:${String(secs).padStart(2, '0')}`
}

function getValidSelectedAnswer(
  userAnswers: unknown,
  questionIndex: number,
  optionCount: number,
): number | undefined {
  if (!userAnswers || typeof userAnswers !== 'object' || Array.isArray(userAnswers)) {
    return undefined
  }

  const selected = (userAnswers as Record<string, unknown>)[String(questionIndex)]
  if (
    typeof selected !== 'number' ||
    !Number.isInteger(selected) ||
    selected < 0 ||
    selected >= optionCount
  ) {
    return undefined
  }
  return selected
}

export function QuizResults({ attempt, quiz, autoSubmitted, userId, practiceBookmarks, onBack }: Props) {
  const [filter, setFilter] = useState<ResultFilter>('all')
  const [tagFilter, setTagFilter] = useState<string | null>(null)
  const [bookmarks, setBookmarks] = useState<BookmarkedQuestion[]>([])
  const [bookmarkError, setBookmarkError] = useState('')
  const pendingBookmarksRef = useRef(new Set<string>())
  const [pendingBookmarks, setPendingBookmarks] = useState<Set<string>>(new Set())

  useEffect(() => {
    let active = true
    void loadBookmarks(userId).then((rows) => {
      if (active) setBookmarks(rows)
    }).catch((error: unknown) => {
      if (active) setBookmarkError(error instanceof Error ? error.message : 'Bookmarks could not be loaded.')
    })
    return () => { active = false }
  }, [userId])

  const quizValidation = useMemo(() => {
    try {
      return { data: validateQuizJson(quiz), error: null }
    } catch (error) {
      return {
        data: null,
        error: error instanceof Error ? error.message : 'Quiz data is invalid.',
      }
    }
  }, [quiz])
  const validatedQuiz = quizValidation.data

  useEffect(() => {
    window.scrollTo({ top: 0, left: 0, behavior: 'instant' })
  }, [attempt.id])

  const result = useMemo(() => {
    const rows = validatedQuiz?.questions.map((question, index) => {
      const selected = getValidSelectedAnswer(attempt.user_answers, index, question.options.length)
      const status: 'unattempted' | 'correct' | 'incorrect' =
        selected === undefined ? 'unattempted' : selected === question.correctIndex ? 'correct' : 'incorrect'
      return { question, index, selected, status }
    }) ?? []

    let correct = 0
    let incorrect = 0
    let unattempted = 0
    const tags = new Set<string>()
    const groupsByTag = new Map<string, { tag: string; rows: typeof rows }>()

    for (const row of rows) {
      if (row.status === 'correct') correct += 1
      else if (row.status === 'incorrect') incorrect += 1
      else unattempted += 1

      const questionTag = row.question.tag?.trim() || undefined
      if (questionTag) tags.add(questionTag)

      if (
        (filter !== 'all' && row.status !== filter) ||
        (tagFilter !== null && questionTag !== tagFilter)
      ) {
        continue
      }

      const groupKey = questionTag ? `tag:${questionTag}` : 'untagged'
      const group = groupsByTag.get(groupKey)
      if (group) group.rows.push(row)
      else groupsByTag.set(groupKey, { tag: questionTag ?? 'Uncategorized (no tag)', rows: [row] })
    }

    return {
      rows,
      correct,
      incorrect,
      unattempted,
      tags: [...tags],
      groups: Array.from(groupsByTag.values()),
    }
  }, [attempt.user_answers, filter, tagFilter, validatedQuiz])

  const scoreMismatch =
    validatedQuiz !== null &&
    (attempt.score !== result.correct || attempt.total_questions !== result.rows.length)
  const invalidSavedSummary =
    !Number.isInteger(attempt.score) ||
    attempt.score < 0 ||
    !Number.isInteger(attempt.total_questions) ||
    attempt.total_questions < 0 ||
    attempt.score > attempt.total_questions
  const snapshotUnavailable =
    attempt.quiz_data_is_snapshot === false ||
    (attempt.quiz_data_is_snapshot === undefined && !attempt.quiz_data)
  const percentage =
    Number.isFinite(attempt.score) &&
    Number.isFinite(attempt.total_questions) &&
    attempt.total_questions > 0
      ? Math.round((attempt.score / attempt.total_questions) * 100)
      : 0
  const attempted = result.correct + result.incorrect
  const accuracy = attempted > 0
    ? `${Math.round((result.correct / attempted) * 100)}%`
    : 'N/A'

  async function explain(question: QuizQuestion) {
    try {
      await openGemini(question)
    } catch (error) {
      console.error('Could not copy the prompt to the clipboard.', error)
    }
  }

  function getBookmark(question: QuizQuestion) {
    const key = bookmarkKey(question)
    return bookmarks.find((bookmark) => bookmarkKey(bookmark.question_data) === key)
  }

  async function toggleBookmark(question: QuizQuestion, index: number) {
    const key = bookmarkKey(question)
    if (pendingBookmarksRef.current.has(key)) return

    pendingBookmarksRef.current.add(key)
    setPendingBookmarks(new Set(pendingBookmarksRef.current))
    const existing = getBookmark(question)
    try {
      if (existing) {
        await removeBookmark(userId, existing.id)
        setBookmarks((current) => current.filter((bookmark) => bookmark.id !== existing.id))
      } else {
        const selected = getValidSelectedAnswer(attempt.user_answers, index, question.options.length)
        const correct = selected === undefined ? null : selected === question.correctIndex
        const practiceBookmark = practiceBookmarks?.[index]
        await saveBookmarks(userId, [{
          ...toBookmarkInput(
            question,
            practiceBookmark?.source_quiz_id ?? (attempt.quiz_id === 'local' ? null : attempt.quiz_id),
            practiceBookmark?.source_quiz_title ?? quiz.title,
          ),
          last_answered_correctly: correct,
          incorrect_count: correct === false ? 1 : 0,
        }])
        setBookmarks(await loadBookmarks(userId))
      }
      setBookmarkError('')
    } catch (error) {
      setBookmarkError(error instanceof Error ? error.message : 'Bookmark could not be updated.')
    } finally {
      pendingBookmarksRef.current.delete(key)
      setPendingBookmarks(new Set(pendingBookmarksRef.current))
    }
  }

  async function setMastery(question: QuizQuestion, status: MasteryStatus) {
    const bookmark = getBookmark(question)
    if (!bookmark) return
    try {
      await updateBookmarkMetadata(userId, bookmark.id, { mastery_status: status })
      setBookmarks((current) => current.map((row) => row.id === bookmark.id
        ? { ...row, mastery_status: status }
        : row))
      setBookmarkError('')
    } catch (error) {
      setBookmarkError(error instanceof Error ? error.message : 'Mastery status could not be updated.')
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

        {attempt.save_error && (
          <div
            role="alert"
            className="mt-5 rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-100"
          >
            <p className="font-bold">This attempt could not be saved to history.</p>
            <p className="mt-1">{attempt.save_error}</p>
          </div>
        )}

        {attempt.bookmark_save_error && (
          <div role="alert" className="mt-5 rounded-xl border border-amber-500/30 bg-amber-500/10 px-4 py-3 text-sm text-amber-100">
            <p className="font-bold">Bookmarks from this session could not be saved.</p>
            <p className="mt-1">{attempt.bookmark_save_error}</p>
          </div>
        )}
        {bookmarkError && (
          <p role="alert" className="mt-5 rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-100">
            Bookmark update failed: {bookmarkError}
          </p>
        )}

        {(scoreMismatch || invalidSavedSummary || snapshotUnavailable || quizValidation.error) && (
          <div
            role="alert"
            className="mt-5 rounded-xl border border-amber-500/30 bg-amber-500/10 px-4 py-3 text-sm text-amber-100"
          >
            <p className="font-bold">Attempt review may be incomplete.</p>
            {scoreMismatch && (
              <p className="mt-1">
                The saved score ({attempt.score} / {attempt.total_questions}) is shown as authoritative.
                Recalculation from the available quiz data gives {result.correct} / {result.rows.length};
                question details may not reflect the quiz as it was taken.
              </p>
            )}
            {snapshotUnavailable && (
              <p className="mt-1">
                A historical quiz snapshot was not saved. Question details use the currently available quiz and may differ from the questions you answered.
              </p>
            )}
            {quizValidation.error && (
              <p className="mt-1">
                Question review is unavailable because the quiz data is invalid: {quizValidation.error}
              </p>
            )}
            {invalidSavedSummary && (
              <p className="mt-1">The saved score or question count is outside its valid range.</p>
            )}
          </div>
        )}

        <section className="mt-5 rounded-xl border border-line bg-ink p-6 text-white shadow-card md:p-8">
          <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
            <div>
              <p className="text-sm font-semibold text-brand">Score summary</p>
              <h1 className="mt-2 text-3xl font-bold">{validatedQuiz?.title ?? 'Quiz results'}</h1>
            </div>
            <div className="text-left md:text-right">
              <p className="text-5xl font-bold">{percentage}%</p>
              <p className="mt-1 text-muted">{attempt.score} / {attempt.total_questions} correct</p>
            </div>
          </div>
          <div className={`mt-7 grid grid-cols-2 gap-3 ${validatedQuiz ? 'md:grid-cols-5' : ''}`}>
            {(validatedQuiz
              ? [
                  ['Correct (saved)', attempt.score, 'text-emerald-300'],
                  ['Incorrect (review)', result.incorrect, 'text-red-300'],
                  ['Unattempted (review)', result.unattempted, 'text-amber-300'],
                  [`Accuracy (${result.correct} / ${attempted} attempted)`, accuracy, 'text-blue-300'],
                  ['Time taken', formatDuration(attempt.time_taken_seconds), 'text-indigo-300'],
                ]
              : [
                  ['Correct (saved)', attempt.score, 'text-emerald-300'],
                  ['Time taken', formatDuration(attempt.time_taken_seconds), 'text-indigo-300'],
                ]
            ).map(([label, value, color]) => (
              <div key={String(label)} className="rounded-xl border border-line bg-surface px-4 py-3">
                <p className={`text-xl font-bold ${color}`}>{value}</p>
                <p className="mt-1 text-xs text-slate-300">{label}</p>
              </div>
            ))}
          </div>
        </section>

        {validatedQuiz && (
          <QuizResultFilters
            tags={result.tags}
            statusFilter={filter}
            tagFilter={tagFilter}
            onStatusFilterChange={setFilter}
            onTagFilterChange={setTagFilter}
          />
        )}

        {validatedQuiz && result.groups.length === 0 && (
          <p className="mt-5 rounded-xl border border-dashed border-line bg-ink p-6 text-center text-muted">
            No questions match these filters.
          </p>
        )}

        <div className="mt-5 space-y-8">
          {validatedQuiz && result.groups.map((group) => (
            <section key={group.tag}>
              <div className="mb-4 flex items-center gap-3">
                <span className="rounded-full border border-blue-400/10 bg-blue-500/15 px-3 py-1 text-xs font-bold text-blue-300">
                  {group.tag}
                </span>
                <span className="text-xs font-semibold text-muted">{group.rows.length} question{group.rows.length === 1 ? '' : 's'}</span>
              </div>
              <div className="space-y-4">
                {group.rows.map(({ question, index, selected, status }) => (
                  <QuizResultQuestionCard
                    key={index}
                    question={question}
                    questionNumber={index + 1}
                    selected={selected}
                    status={status}
                    onExplain={(item) => void explain(item)}
                    bookmarked={Boolean(getBookmark(question))}
                    bookmarkPending={pendingBookmarks.has(bookmarkKey(question))}
                    onToggleBookmark={() => void toggleBookmark(question, index)}
                    masteryStatus={practiceBookmarks ? getBookmark(question)?.mastery_status : undefined}
                    onMasteryChange={practiceBookmarks ? (masteryStatus) => void setMastery(question, masteryStatus) : undefined}
                  />
                ))}
              </div>
            </section>
          ))}
        </div>
      </div>

    </main>
  )
}
