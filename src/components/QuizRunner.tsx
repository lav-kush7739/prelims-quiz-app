import { useCallback, useEffect, useRef, useState } from 'react'
import { ArrowUp, Bookmark, ChevronLeft, ChevronRight, Clock3, Send } from 'lucide-react'
import { ConfirmationModal } from './ConfirmationModal'
import { supabase } from '../lib/supabase'
import { bookmarkKey, loadBookmarks, saveBookmarks, toBookmarkInput } from '../lib/bookmarks'
import type { BookmarkedQuestion, QuizAttempt, QuizData } from '../types'

interface Props {
  quiz: QuizData
  quizId: string | null
  userId: string
  timerLimit: number
  initialAnswers: Record<string, number>
  practiceBookmarks?: BookmarkedQuestion[]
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

function getValidInitialAnswers(questions: QuizData['questions'], initialAnswers: Record<string, number>) {
  const answers: Record<string, number> = {}
  questions.forEach((question, index) => {
    const answer = initialAnswers[String(index)]
    if (Number.isInteger(answer) && answer >= 0 && answer < question.options.length) {
      answers[String(index)] = answer
    }
  })
  return answers
}

export function QuizRunner({ quiz, quizId, userId, timerLimit, initialAnswers, practiceBookmarks, onFinished, onExit }: Props) {
  const [remaining, setRemaining] = useState(timerLimit)
  const [page, setPage] = useState(0)
  const [answers, setAnswers] = useState(() => getValidInitialAnswers(quiz.questions, initialAnswers))
  const [showExitConfirmation, setShowExitConfirmation] = useState(false)
  const [showSubmit, setShowSubmit] = useState(false)
  const [showScrollTop, setShowScrollTop] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [bookmarkedIndexes, setBookmarkedIndexes] = useState<Set<number>>(
    () => new Set(practiceBookmarks?.map((_, index) => index) ?? []),
  )
  const submittedRef = useRef(false)
  const answersRef = useRef(answers)
  const startedAtMonotonic = useRef<number | null>(null)
  const deadlineMonotonic = useRef<number | null>(null)
  const mountedRef = useRef(true)
  const bookmarkedRef = useRef(bookmarkedIndexes)
  const pageSize = 10
  const pageCount = Math.ceil(quiz.questions.length / pageSize)
  const start = page * pageSize
  const visibleQuestions = quiz.questions.slice(start, start + pageSize)
  const answeredCount = Object.keys(answers).length

  const submitAttempt = useCallback(async (autoSubmitted: boolean) => {
    if (submittedRef.current) return
    submittedRef.current = true
    setSubmitting(true)
    const submittedAt = performance.now()
    const rawElapsed = Math.max(0, Math.round((submittedAt - (startedAtMonotonic.current ?? submittedAt)) / 1000))
    const elapsed = timerLimit > 0 ? Math.min(timerLimit, rawElapsed) : rawElapsed
    const submittedAnswers = answersRef.current
    let score = 0
    quiz.questions.forEach((question, index) => {
      if (submittedAnswers[String(index)] === question.correctIndex) score += 1
    })

    let savedId: string | null = null
    let saveError = practiceBookmarks
      ? undefined
      : !supabase
      ? 'This attempt was not saved because Supabase is unavailable.'
      : !quizId
        ? 'This quiz is not saved to the library, so this attempt cannot be saved to history.'
        : undefined
    if (!practiceBookmarks && supabase && quizId) {
      try {
        const { data, error } = await supabase
          .from('quiz_attempts')
          .upsert({
            user_id: userId,
            quiz_id: quizId,
            score,
            total_questions: quiz.questions.length,
            time_taken_seconds: elapsed,
            timer_limit_seconds: timerLimit,
            user_answers: submittedAnswers,
            quiz_data: quiz,
            auto_submitted: autoSubmitted,
            completed_at: new Date().toISOString(),
          }, { onConflict: 'user_id,quiz_id' })
          .select()
          .single()
        if (error) throw error
        if (!data) throw new Error('The save request returned no attempt.')
        savedId = data.id
        saveError = undefined
      } catch (error) {
        saveError = error instanceof Error ? error.message : 'The attempt could not be saved to history.'
      }
    }

    let bookmarkSaveError: string | undefined
    try {
      if (practiceBookmarks) {
        await saveBookmarks(userId, practiceBookmarks.map((bookmark, index) => {
          const selected = submittedAnswers[String(index)]
          const correct = selected === undefined ? null : selected === bookmark.question_data.correctIndex
          return {
            ...toBookmarkInput(bookmark.question_data, bookmark.source_quiz_id, bookmark.source_quiz_title),
            mastery_status: bookmark.mastery_status,
            last_answered_correctly: correct,
            incorrect_count: correct === false ? 1 : 0,
            last_practiced_at: new Date().toISOString(),
          }
        }))
      } else {
        const selectedIndexes = [...bookmarkedRef.current]
        await saveBookmarks(userId, selectedIndexes.map((index) => {
          const question = quiz.questions[index]
          const selected = submittedAnswers[String(index)]
          const correct = selected === undefined ? null : selected === question.correctIndex
          return {
            ...toBookmarkInput(question, quizId, quiz.title),
            last_answered_correctly: correct,
            incorrect_count: correct === false ? 1 : 0,
          }
        }))
      }
    } catch (error) {
      bookmarkSaveError = error instanceof Error ? error.message : 'Bookmarks could not be saved.'
    }

    if (mountedRef.current) {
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
          save_error: saveError,
          bookmark_save_error: bookmarkSaveError,
        },
        quiz,
        autoSubmitted,
      )
    }
  }, [onFinished, practiceBookmarks, quiz, quizId, timerLimit, userId])

  useEffect(() => {
    mountedRef.current = true
    const now = performance.now()
    if (startedAtMonotonic.current === null) startedAtMonotonic.current = now
    if (deadlineMonotonic.current === null) {
      deadlineMonotonic.current = startedAtMonotonic.current + timerLimit * 1000
    }

    const interval = window.setInterval(() => {
      const remainingSeconds = Math.max(
        0,
        Math.ceil(((deadlineMonotonic.current ?? now) - performance.now()) / 1000),
      )
      setRemaining(remainingSeconds)

      if (timerLimit > 0 && remainingSeconds === 0) {
        window.clearInterval(interval)
        void submitAttempt(true)
      }
    }, 250)
    return () => {
      mountedRef.current = false
      window.clearInterval(interval)
    }
  }, [submitAttempt, timerLimit])

  useEffect(() => {
    bookmarkedRef.current = bookmarkedIndexes
  }, [bookmarkedIndexes])

  useEffect(() => {
    if (practiceBookmarks || !quizId) return
    let active = true
    void loadBookmarks(userId).then((bookmarks) => {
      if (!active) return
      const saved = new Set<number>()
      quiz.questions.forEach((question, index) => {
        const key = bookmarkKey(question)
        const prompt = question.question.trim().toLocaleLowerCase()
        if (bookmarks.some((bookmark) =>
          (bookmark.source_quiz_id === quizId && bookmark.source_question_id === String(question.id))
          || bookmark.question_data.question.trim().toLocaleLowerCase() === prompt
          || bookmarkKey(bookmark.question_data) === key,
        )) {
          saved.add(index)
        }
      })
      setBookmarkedIndexes(saved)
    }).catch((error: unknown) => {
      console.error('Existing bookmarks could not be loaded.', error)
    })
    return () => { active = false }
  }, [practiceBookmarks, quiz.questions, quizId, userId])

  useEffect(() => {
    function updateScrollButton() {
      setShowScrollTop(window.scrollY > 500)
    }
    window.addEventListener('scroll', updateScrollButton, { passive: true })
    return () => window.removeEventListener('scroll', updateScrollButton)
  }, [])

  function chooseAnswer(questionIndex: number, optionIndex: number) {
    const next = { ...answersRef.current, [String(questionIndex)]: optionIndex }
    answersRef.current = next
    setAnswers(next)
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

  function goToPage(pageIndex: number) {
    if (pageIndex === page) return
    setPage(pageIndex)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  return (
    <main className="min-h-screen bg-canvas">
      <header className="sticky top-0 z-20 border-b border-line bg-ink/95 backdrop-blur">
        {timerLimit > 0 && <div className="h-[3px] w-full bg-line">
          <div
            className="h-full bg-brand transition-[width] duration-300"
            style={{ width: `${quiz.questions.length ? ((answeredCount / quiz.questions.length) * 100) : 0}%` }}
          />
        </div>}
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-5 py-4 lg:px-8">
          <div>
            <button
              type="button"
              onClick={() => setShowExitConfirmation(true)}
              disabled={submitting}
              className="text-xs font-bold text-muted hover:text-brand disabled:cursor-not-allowed disabled:opacity-40"
            >
              Exit quiz
            </button>
            <h1 className="mt-1 text-lg font-bold text-zinc-100">{quiz.title}</h1>
          </div>
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={requestSubmit}
              disabled={submitting}
              className="flex items-center gap-2 rounded-lg bg-emerald-600 px-3 py-2 text-sm font-bold text-white disabled:cursor-not-allowed disabled:opacity-40"
            >
              <Send size={16} /> Submit quiz
            </button>
            <div className="hidden rounded-lg border border-line bg-surface px-3 py-2 text-sm font-semibold text-zinc-300 sm:block">
              Answered: {answeredCount} / {quiz.questions.length}
            </div>
            <div
              className={`flex items-center gap-2 rounded-lg px-4 py-2 font-bold ${
                remaining <= 30 ? 'timer-danger border border-red-500/30 bg-red-500/10 text-red-300' : 'border border-brand/20 bg-brand/10 text-brand'
              }`}
            >
              <Clock3 size={18} />
              {timerLimit > 0 ? formatClock(remaining) : 'Untimed'}
            </div>
          </div>
        </div>
      </header>

      <div className="mx-auto max-w-[820px] px-5 py-6 lg:px-8">
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
          <p className="text-sm font-bold text-muted">Page {page + 1} of {pageCount}</p>
          <div className="flex flex-wrap gap-2">
            {Array.from({ length: pageCount }, (_, index) => (
              <button
                key={index}
                type="button"
                onClick={() => goToPage(index)}
                className={`relative grid h-9 w-9 place-items-center rounded-lg text-sm font-bold ${
                  index === page ? 'bg-brand text-zinc-950' : 'border border-line bg-surface text-zinc-300 hover:border-interactive'
                }`}
              >
                {index + 1}
                {pageAnswered(index) > 0 && (
                  <span className="absolute -right-1 -top-1 h-2.5 w-2.5 rounded-full border-2 border-ink bg-emerald-500" />
                )}
              </button>
            ))}
          </div>
        </div>

        <div className="space-y-4">
          {visibleQuestions.map((question, visibleIndex) => {
            const questionIndex = start + visibleIndex
            return (
              <section key={String(questionIndex)} className="rounded-xl border border-line bg-ink p-5 shadow-card md:p-6">
                <div className="flex items-start justify-between gap-3">
                  <h2 className="whitespace-pre-wrap text-base font-semibold leading-[1.6] text-zinc-100 md:text-[17px]">
                    <span className="mr-2 text-brand">Q{questionIndex + 1}.</span>{question.question}
                  </h2>
                  {!practiceBookmarks && <button type="button"
                    aria-label={bookmarkedIndexes.has(questionIndex) ? 'Remove bookmark' : 'Bookmark question'}
                    aria-pressed={bookmarkedIndexes.has(questionIndex)}
                    onClick={() => setBookmarkedIndexes((current) => {
                      const next = new Set(current)
                      if (next.has(questionIndex)) next.delete(questionIndex)
                      else next.add(questionIndex)
                      bookmarkedRef.current = next
                      return next
                    })}
                    className={`shrink-0 rounded-lg border p-2 ${bookmarkedIndexes.has(questionIndex) ? 'border-brand bg-brand/10 text-brand' : 'border-line text-muted hover:text-brand'}`}>
                    <Bookmark size={18} fill={bookmarkedIndexes.has(questionIndex) ? 'currentColor' : 'none'} />
                  </button>}
                </div>
                <div className="mt-4 grid gap-2">
                  {question.options.map((option, optionIndex) => (
                    <label
                      key={optionIndex}
                      className={`flex cursor-pointer items-center gap-3 rounded-xl border px-4 py-3 transition ${
                        answers[String(questionIndex)] === optionIndex
                          ? 'border-brand bg-brand/10'
                          : 'border-line bg-surface hover:border-interactive'
                      }`}
                    >
                      <input
                        type="radio"
                        name={`question-${questionIndex}`}
                        checked={answers[String(questionIndex)] === optionIndex}
                        onChange={() => chooseAnswer(questionIndex, optionIndex)}
                        className="h-4 w-4 accent-[#E5A93C]"
                      />
                      <span className="whitespace-pre-wrap text-sm font-medium text-zinc-300">{option}</span>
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
            onClick={() => goToPage(page - 1)}
            className="flex items-center gap-2 rounded-xl border border-line bg-surface px-4 py-3 font-bold text-zinc-300 disabled:opacity-40"
          >
            <ChevronLeft size={18} /> Previous
          </button>
          {page < pageCount - 1 ? (
            <button
              type="button"
              onClick={() => goToPage(page + 1)}
              className="flex items-center gap-2 rounded-xl bg-brand px-5 py-3 font-bold text-zinc-950"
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
        <div className="fixed inset-0 z-50 grid place-items-center bg-black/70 px-5">
          <div className="w-full max-w-md rounded-xl border border-line bg-ink p-6 shadow-2xl">
            <h2 className="text-xl font-bold text-zinc-100">Submit unfinished quiz?</h2>
            <p className="mt-2 text-muted">{unanswered} question{unanswered === 1 ? '' : 's'} remain unanswered.</p>
            <div className="mt-6 flex justify-end gap-3">
              <button type="button" onClick={() => setShowSubmit(false)} className="rounded-xl border border-line px-4 py-2 font-bold text-zinc-300">
                Keep answering
              </button>
              <button type="button" onClick={() => void submitAttempt(false)} className="rounded-xl bg-emerald-600 px-4 py-2 font-bold text-white">
                Submit anyway
              </button>
            </div>
          </div>
        </div>
      )}

      <ConfirmationModal
        open={showExitConfirmation}
        title="Exit quiz?"
        message="Your unsaved answers and bookmarks from this session will be discarded if you exit now. Submit the quiz to save them."
        cancelLabel="Continue quiz"
        confirmLabel="Exit quiz"
        onCancel={() => setShowExitConfirmation(false)}
        onConfirm={onExit}
      />

      {showScrollTop && (
        <button
          type="button"
          onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
          className="fixed bottom-6 right-60 z-40 grid h-12 w-12 place-items-center rounded-full border border-brand bg-ink text-brand shadow-card transition hover:bg-brand hover:text-zinc-950"
          aria-label="Scroll to top"
        >
          <ArrowUp size={20} />
        </button>
      )}
    </main>
  )
}
