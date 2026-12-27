import { useEffect, useState } from 'react'
import { Bookmark, BrainCircuit, LogOut, Plus, History } from 'lucide-react'
import { AuthForm } from './components/AuthForm'
import { BookmarksPage } from './components/BookmarksPage'
import { QuizSetup } from './components/QuizSetup'
import { QuizRunner } from './components/QuizRunner'
import { QuizResults } from './components/QuizResults'
import { PastQuizzes } from './components/PastQuizzes'
import { ConfirmationModal } from './components/ConfirmationModal'
import { isLocalAuthBypass, supabase } from './lib/supabase'
import type { BookmarkedQuestion, QuizAttempt, QuizData, SavedQuiz } from './types'

type Screen =
  | { name: 'setup' }
  | { name: 'past' }
  | { name: 'bookmarks' }
  | { name: 'runner'; quiz: QuizData; quizId: string | null; timer: number; initialAnswers: Record<string, number>; practiceBookmarks?: BookmarkedQuestion[] }
  | { name: 'results'; attempt: QuizAttempt; quiz: QuizData; autoSubmitted: boolean; practiceBookmarks?: BookmarkedQuestion[] }

export default function App() {
  const [sessionUser, setSessionUser] = useState<{ id: string; email?: string } | null>(
    isLocalAuthBypass ? { id: 'local-user', email: 'Local test mode' } : null,
  )
  const [authLoading, setAuthLoading] = useState(Boolean(supabase) && !isLocalAuthBypass)
  const [screen, setScreen] = useState<Screen>({ name: 'setup' })
  const [quizzes, setQuizzes] = useState<SavedQuiz[]>([])
  const [showLogoutConfirmation, setShowLogoutConfirmation] = useState(false)

  async function loadQuizzes() {
    if (!supabase) return
    const { data, error } = await supabase
      .from('quizzes')
      .select('*')
      .order('created_at', { ascending: false })
    if (!error) setQuizzes((data ?? []) as SavedQuiz[])
  }

  useEffect(() => {
    if (!supabase || isLocalAuthBypass) return
    void supabase.auth.getSession().then(({ data }) => {
      setSessionUser(data.session?.user ?? null)
      setAuthLoading(false)
    })
    const { data } = supabase.auth.onAuthStateChange((_event, session) => {
      setSessionUser(session?.user ?? null)
    })
    return () => data.subscription.unsubscribe()
  }, [])

  useEffect(() => {
    if (sessionUser) void loadQuizzes()
  }, [sessionUser])

  if (authLoading) {
    return <main className="grid min-h-screen place-items-center bg-canvas text-muted">Loading...</main>
  }

  if (!supabase && !isLocalAuthBypass) return <AuthForm />
  if (!sessionUser) return <AuthForm />

  async function logout() {
    setShowLogoutConfirmation(false)
    await supabase?.auth.signOut()
  }

  function startQuiz(quiz: QuizData, quizId: string | null, timer: number, initialAnswers: Record<string, number> = {}) {
    setScreen({ name: 'runner', quiz, quizId, timer, initialAnswers })
  }

  function startBookmarkPractice(bookmarks: BookmarkedQuestion[], timer: number) {
    const subjects = [...new Set(bookmarks.map((bookmark) => bookmark.subject))]
    const title = `Bookmark Practice — ${subjects.length === 1 ? subjects[0] : 'Filtered Questions'}`
    setScreen({
      name: 'runner',
      quiz: { title, subject: subjects.length === 1 ? subjects[0] : undefined, questions: bookmarks.map((row) => row.question_data) },
      quizId: null,
      timer,
      initialAnswers: {},
      practiceBookmarks: bookmarks,
    })
  }

  if (screen.name === 'runner') {
    return (
      <QuizRunner
        quiz={screen.quiz}
        quizId={screen.quizId}
        userId={sessionUser.id}
        timerLimit={screen.timer}
        initialAnswers={screen.initialAnswers}
        practiceBookmarks={screen.practiceBookmarks}
        onFinished={(attempt, quiz, autoSubmitted) =>
          setScreen({ name: 'results', attempt, quiz, autoSubmitted, practiceBookmarks: screen.practiceBookmarks })
        }
        onExit={() => setScreen({ name: 'setup' })}
      />
    )
  }

  if (screen.name === 'results') {
    return (
      <QuizResults
        key={screen.attempt.id}
        attempt={screen.attempt}
        quiz={screen.quiz}
        autoSubmitted={screen.autoSubmitted}
        userId={sessionUser.id}
        practiceBookmarks={screen.practiceBookmarks}
        onBack={() => setScreen({ name: 'past' })}
      />
    )
  }

  return (
    <main className="min-h-screen bg-canvas">
      <nav className="sticky top-0 z-30 border-b border-line bg-ink/95 backdrop-blur">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-5 py-3 lg:px-8">
          <button type="button" onClick={() => setScreen({ name: 'setup' })} className="flex items-center gap-2 font-bold text-zinc-100">
            <span className="grid h-9 w-9 place-items-center rounded-xl border border-brand/40 bg-brand/10 text-brand"><BrainCircuit size={19} /></span>
            <span className="hidden sm:inline">Prelims<span className="text-brand">Quiz</span></span>
          </button>
          <div className="flex items-center gap-1 sm:gap-2">
            <button
              type="button"
              onClick={() => setScreen({ name: 'setup' })}
              className={`flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-bold ${screen.name === 'setup' ? 'bg-brand/10 text-brand' : 'text-muted hover:text-zinc-100'}`}
            >
              <Plus size={17} /> <span className="hidden md:inline">New quiz</span>
            </button>
            <button
              type="button"
              onClick={() => setScreen({ name: 'past' })}
              className={`flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-bold ${screen.name === 'past' ? 'bg-brand/10 text-brand' : 'text-muted hover:text-zinc-100'}`}
            >
              <History size={17} /> <span className="hidden md:inline">Past quizzes</span>
            </button>
            <button
              type="button"
              onClick={() => setScreen({ name: 'bookmarks' })}
              className={`flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-bold ${screen.name === 'bookmarks' ? 'bg-brand/10 text-brand' : 'text-muted hover:text-zinc-100'}`}
            >
              <Bookmark size={17} /> <span className="hidden md:inline">Bookmarks</span>
            </button>
            {!isLocalAuthBypass && (
              <button type="button" onClick={() => setShowLogoutConfirmation(true)} className="ml-1 flex items-center gap-2 rounded-lg border border-line px-3 py-2 text-sm font-bold text-muted hover:border-interactive hover:text-zinc-100">
                <LogOut size={17} /> <span className="hidden lg:inline">{sessionUser.email}</span>
              </button>
            )}
          </div>
        </div>
      </nav>

      {screen.name === 'setup' ? (
        <QuizSetup quizzes={quizzes} userId={sessionUser.id} onRefresh={() => void loadQuizzes()} onStart={startQuiz} />
      ) : screen.name === 'past' ? (
        <PastQuizzes
          quizzes={quizzes}
          onRefresh={() => void loadQuizzes()}
          onStartQuiz={(saved, timerSeconds, initialAnswers) => startQuiz(saved.quiz_data, saved.id, timerSeconds, initialAnswers)}
          onReview={(attempt) => {
            if (attempt.quiz_data) setScreen({ name: 'results', attempt, quiz: attempt.quiz_data, autoSubmitted: attempt.auto_submitted })
          }}
        />
      ) : (
        <BookmarksPage userId={sessionUser.id} onPractice={startBookmarkPractice} />
      )}

      <ConfirmationModal
        open={showLogoutConfirmation}
        title="Log out?"
        message="Are you sure you want to log out of your account?"
        cancelLabel="No"
        confirmLabel="Yes, log out"
        onCancel={() => setShowLogoutConfirmation(false)}
        onConfirm={() => void logout()}
      />
    </main>
  )
}
