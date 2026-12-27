import { useRef, useState, type ChangeEvent } from 'react'
import { BookOpen, Clock3, FileJson, Library, LoaderCircle, UploadCloud } from 'lucide-react'
import { supabase } from '../lib/supabase'
import type { QuizData, SavedQuiz } from '../types'
import { sampleQuiz, validateQuizJson } from '../utils/jsonValidator'

interface Props {
  quizzes: SavedQuiz[]
  userId: string
  onRefresh: () => void
  onStart: (quiz: QuizData, quizId: string | null, timer: number, initialAnswers: Record<string, number>) => void
}

export function formatSeconds(seconds: number) {
  if (!Number.isInteger(seconds) || seconds < 0) return ''
  const hours = Math.floor(seconds / 3600)
  const minutes = Math.floor((seconds % 3600) / 60)
  const secs = seconds % 60
  return hours
    ? `${hours}h ${String(minutes).padStart(2, '0')}m ${String(secs).padStart(2, '0')}s`
    : `${minutes}m ${String(secs).padStart(2, '0')}s`
}

export function QuizSetup({ quizzes, userId, onRefresh, onStart }: Props) {
  const inputRef = useRef<HTMLInputElement>(null)
  const [selected, setSelected] = useState<{ quiz: QuizData; id: string | null } | null>(null)
  const [timerMinutes, setTimerMinutes] = useState('10')
  const [error, setError] = useState('')
  const [saving, setSaving] = useState(false)
  const [starting, setStarting] = useState(false)

  async function handleFile(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0]
    if (!file) return
    setError('')
    try {
      const parsed = JSON.parse(await file.text())
      const quiz = validateQuizJson(parsed)
      setSelected({ quiz, id: null })
      if (!supabase) {
        setError('Quiz loaded locally. Supabase is not configured, so it cannot be saved yet.')
        return
      }
      setSaving(true)
      const { data, error: insertError } = await supabase
        .from('quizzes')
        .insert({
          user_id: userId,
          title: quiz.title,
          description: quiz.description ?? null,
          question_count: quiz.questions.length,
          quiz_data: quiz,
        })
        .select()
        .single()
      setSaving(false)
      if (insertError) throw insertError
      setSelected({ quiz, id: data.id })
      onRefresh()
    } catch (caught) {
      setSaving(false)
      setError(caught instanceof Error ? caught.message : 'The file could not be read.')
    } finally {
      event.target.value = ''
    }
  }

  async function loadSample() {
    setError('')
    if (!supabase) {
      setSelected({ quiz: sampleQuiz, id: null })
      setError('Sample loaded locally. Supabase is not configured, so it cannot be saved yet.')
      return
    }
    setSaving(true)
    const { data, error: insertError } = await supabase
      .from('quizzes')
      .insert({
        user_id: userId,
        title: sampleQuiz.title,
        description: sampleQuiz.description ?? null,
        question_count: sampleQuiz.questions.length,
        quiz_data: sampleQuiz,
      })
      .select()
      .single()
    setSaving(false)
    if (insertError) {
      setError(insertError.message)
      setSelected({ quiz: sampleQuiz, id: null })
      return
    }
    setSelected({ quiz: sampleQuiz, id: data.id })
    onRefresh()
  }

  const parsedTimerMinutes = Number(timerMinutes)
  const timerSeconds = parsedTimerMinutes * 60
  const timerValid = timerMinutes.trim() !== '' && Number.isSafeInteger(timerSeconds) && parsedTimerMinutes >= 1

  async function startSelectedQuiz() {
    if (!selected || !timerValid || starting || saving) return
    setError('')
    let initialAnswers: Record<string, number> = {}
    if (selected.id && supabase) {
      setStarting(true)
      try {
        const { data, error: attemptError } = await supabase
          .from('quiz_attempts')
          .select('user_answers')
          .eq('user_id', userId)
          .eq('quiz_id', selected.id)
          .maybeSingle()
        if (attemptError) {
          setError(attemptError.message)
          return
        }
        initialAnswers = data?.user_answers ?? {}
      } catch (caught) {
        setError(caught instanceof Error ? caught.message : 'Saved answers could not be loaded.')
        return
      } finally {
        setStarting(false)
      }
    }
    onStart(selected.quiz, selected.id, timerSeconds, initialAnswers)
  }

  return (
    <div className="mx-auto max-w-5xl px-5 py-6">
      <div className="mb-5">
        <p className="text-sm font-bold uppercase tracking-[0.18em] text-brand">Create</p>
        <h1 className="mt-2 text-3xl font-bold text-zinc-100">New quiz</h1>
      </div>

      <div className="rounded-xl border border-line bg-ink p-5 shadow-card md:p-6">
        <div className="grid md:grid-cols-2">
          <section className="md:pr-6">
            <h2 className="flex items-center gap-2 text-lg font-bold text-zinc-100">
              <FileJson size={20} className="text-brand" /> Upload quiz JSON
            </h2>
            <button
              type="button"
              onClick={() => inputRef.current?.click()}
              className="mt-4 flex min-h-36 w-full flex-col items-center justify-center rounded-xl border border-dashed border-interactive bg-surface/60 px-6 text-center transition hover:border-brand hover:bg-brand/5"
            >
              {saving ? <LoaderCircle className="animate-spin text-brand" size={38} /> : <UploadCloud className="text-brand" size={38} />}
              <span className="mt-4 font-bold text-zinc-100">{saving ? 'Saving quiz...' : 'Drop or choose a JSON file'}</span>
              <span className="mt-2 text-sm text-muted">Supports the structured MCQ format</span>
            </button>
            <input ref={inputRef} type="file" accept=".json,application/json" onChange={handleFile} className="hidden" />
            <button type="button" onClick={loadSample} className="mt-4 text-sm font-bold text-brand">
              Load sample quiz
            </button>
            {error && <p className="mt-4 rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700">{error}</p>}
            {selected && (
              <div className="mt-5 flex items-center gap-3 rounded-xl border border-emerald-500/20 bg-emerald-500/10 px-4 py-3">
                <BookOpen size={20} className="text-emerald-600" />
                <div>
                  <p className="font-bold text-emerald-900">{selected.quiz.title}</p>
                  <p className="text-sm text-emerald-700">{selected.quiz.questions.length} questions selected</p>
                </div>
              </div>
            )}
          </section>

          <section className="mt-6 border-t border-line pt-6 md:mt-0 md:border-l md:border-t-0 md:pl-6 md:pt-0">
            <h2 className="flex items-center gap-2 text-lg font-bold text-zinc-100">
              <Clock3 size={20} className="text-brand" /> Quiz setup
            </h2>
            <label className="mt-4 block text-sm font-bold text-zinc-300">
              Quiz Timer (in minutes)
              <input
                type="number"
                min={1}
                step={1}
                value={timerMinutes}
                onChange={(event) => setTimerMinutes(event.target.value)}
                className="mt-2 w-full rounded-xl border border-interactive bg-[#171A2C] px-4 py-3 text-zinc-100 [color-scheme:dark] outline-none focus:border-brand focus:ring-4 focus:ring-brand/10"
              />
            </label>
            <p className={`mt-2 text-sm ${timerValid ? 'text-muted' : 'text-red-400'}`}>
              {timerValid ? `= ${formatSeconds(timerSeconds)}` : 'Enter a positive whole number of at least 1 minute.'}
            </p>
            <button
              type="button"
              disabled={!selected || !timerValid || saving || starting}
              onClick={() => void startSelectedQuiz()}
              className="mt-6 w-full rounded-xl bg-brand px-5 py-3 font-bold text-zinc-950 transition hover:bg-[#F0B64C] disabled:cursor-not-allowed disabled:opacity-40"
            >
              {starting ? 'Loading saved answers...' : 'Start quiz'}
            </button>
          </section>
        </div>
      </div>

      <section className="mt-6">
        <h2 className="flex items-center gap-2 text-lg font-bold text-zinc-100">
          <Library size={20} className="text-brand" /> Saved library
        </h2>
        <div className="mt-4 grid gap-3 sm:grid-cols-2">
          {quizzes.length === 0 ? (
            <p className="text-sm text-muted">Uploaded JSONs you save will appear here for quick replay.</p>
          ) : quizzes.map((quiz) => (
            <button
              key={quiz.id}
              type="button"
              onClick={() => setSelected({ quiz: quiz.quiz_data, id: quiz.id })}
              aria-pressed={selected?.id === quiz.id}
              className={`w-full rounded-xl border px-4 py-3 text-left transition ${
                selected?.id === quiz.id ? 'border-brand bg-brand/10' : 'border-line bg-surface hover:border-interactive'
              }`}
            >
              <span className="block font-bold text-zinc-100">{quiz.title}</span>
              <span className="mt-1 block text-sm text-muted">
                {quiz.question_count} question{quiz.question_count === 1 ? '' : 's'}
              </span>
            </button>
          ))}
        </div>
      </section>
    </div>
  )
}
