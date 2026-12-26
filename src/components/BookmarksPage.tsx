import { useEffect, useMemo, useState } from 'react'
import { Play, Search, Trash2 } from 'lucide-react'
import { loadBookmarks, removeBookmark, updateBookmarkMetadata } from '../lib/bookmarks'
import { supabase } from '../lib/supabase'
import type { BookmarkedQuestion, MasteryStatus } from '../types'

interface Props {
  userId: string
  onPractice: (bookmarks: BookmarkedQuestion[], timerSeconds: number) => void
}

export function BookmarksPage({ userId, onPractice }: Props) {
  const [bookmarks, setBookmarks] = useState<BookmarkedQuestion[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [subjectFilter, setSubjectFilter] = useState('')
  const [themeFilter, setThemeFilter] = useState('')
  const [search, setSearch] = useState('')
  const [shuffle, setShuffle] = useState(false)
  const [limit, setLimit] = useState('all')
  const [timer, setTimer] = useState('600')
  const [practicePreset, setPracticePreset] = useState('all')
  const [expanded, setExpanded] = useState<Set<string>>(new Set())

  useEffect(() => {
    let active = true
    void loadBookmarks(userId).then((rows) => {
      if (active) setBookmarks(rows)
    }).catch((caught: unknown) => {
      if (active) setError(caught instanceof Error ? caught.message : 'Bookmarks could not be loaded.')
    }).finally(() => {
      if (active) setLoading(false)
    })
    return () => { active = false }
  }, [userId])

  const subjects = useMemo(() => {
    const counts = new Map<string, number>()
    for (const bookmark of bookmarks) {
      counts.set(bookmark.subject, (counts.get(bookmark.subject) ?? 0) + 1)
    }
    return [...counts].sort(([left], [right]) => left.localeCompare(right))
  }, [bookmarks])
  const themes = useMemo(() => [...new Set(bookmarks
    .filter((bookmark) => !subjectFilter || bookmark.subject === subjectFilter)
    .map((bookmark) => bookmark.theme || 'General'))].sort(), [bookmarks, subjectFilter])
  const filtered = useMemo(() => {
    const term = search.trim().toLocaleLowerCase()
    return bookmarks.filter((bookmark) => {
      if (subjectFilter && bookmark.subject !== subjectFilter) return false
      if (themeFilter && (bookmark.theme || 'General') !== themeFilter) return false
      if (!term) return true
      return [
        bookmark.question_data.question,
        bookmark.question_data.explanation,
        bookmark.theme || 'General',
        bookmark.source_quiz_title,
      ].some((value) => value.toLocaleLowerCase().includes(term))
    })
  }, [bookmarks, search, subjectFilter, themeFilter])
  const practiceSelection = useMemo(() => {
    let selected = [...filtered]
    if (practicePreset === 'unmastered') {
      selected = selected.filter((bookmark) => bookmark.mastery_status !== 'mastered')
    } else if (practicePreset === 'incorrect') {
      selected.sort((left, right) => {
        const rank = (value: boolean | null) => value === null ? 0 : value ? 2 : 1
        return rank(left.last_answered_correctly) - rank(right.last_answered_correctly)
          || right.incorrect_count - left.incorrect_count
      })
    } else if (practicePreset === 'least-recent') {
      selected.sort((left, right) => {
        if (!left.last_practiced_at) return right.last_practiced_at ? -1 : 0
        if (!right.last_practiced_at) return 1
        return new Date(left.last_practiced_at).getTime() - new Date(right.last_practiced_at).getTime()
      })
    }
    return limit === 'all' ? selected : selected.slice(0, Number(limit))
  }, [filtered, limit, practicePreset])

  async function remove(bookmark: BookmarkedQuestion) {
    setError('')
    try {
      await removeBookmark(userId, bookmark.id)
      setBookmarks((current) => current.filter((row) => row.id !== bookmark.id))
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : 'Bookmark could not be removed.')
    }
  }

  async function saveMetadata(bookmark: BookmarkedQuestion, subject: string, theme: string) {
    const cleanedSubject = subject.trim() || 'Uncategorized'
    const cleanedTheme = theme.trim() || null
    try {
      await updateBookmarkMetadata(userId, bookmark.id, { subject: cleanedSubject, theme: cleanedTheme })
      setBookmarks((current) => current.map((row) => row.id === bookmark.id
        ? { ...row, subject: cleanedSubject, theme: cleanedTheme }
        : row))
      setError('')
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : 'Bookmark metadata could not be updated.')
    }
  }

  async function setMastery(bookmark: BookmarkedQuestion, mastery_status: MasteryStatus) {
    try {
      await updateBookmarkMetadata(userId, bookmark.id, { mastery_status })
      setBookmarks((current) => current.map((row) => row.id === bookmark.id ? { ...row, mastery_status } : row))
      setError('')
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : 'Mastery status could not be updated.')
    }
  }

  function startPractice() {
    let selected = [...practiceSelection]
    if (shuffle) {
      selected = [...selected]
      for (let index = selected.length - 1; index > 0; index -= 1) {
        const other = Math.floor(Math.random() * (index + 1))
        ;[selected[index], selected[other]] = [selected[other], selected[index]]
      }
    }
    if (selected.length) onPractice(selected, Number(timer))
  }

  return (
    <div className="mx-auto max-w-6xl px-5 py-8 lg:px-8">
      <header className="mb-7">
        <p className="text-sm font-bold uppercase tracking-[0.18em] text-brand">Library</p>
        <h1 className="mt-2 text-3xl font-bold text-zinc-100">Bookmarked questions</h1>
      </header>
      {!supabase && (
        <p className="mb-5 rounded-xl border border-amber-500/30 bg-amber-500/10 px-4 py-3 text-sm text-amber-100">
          Bookmarks are saved in this browser only while Supabase is not configured.
        </p>
      )}
      {error && <p role="alert" className="mb-5 rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-100">{error}</p>}

      <section className="mb-6 rounded-xl border border-line bg-ink p-5">
        <div className="grid gap-3 md:grid-cols-[1fr_auto_auto]">
          <label className="relative">
            <span className="sr-only">Search bookmarks</span>
            <Search size={17} className="absolute left-3 top-3.5 text-muted" />
            <input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search questions, explanations, or quizzes"
              className="w-full rounded-lg border border-line bg-surface py-3 pl-10 pr-3 text-sm text-zinc-100 outline-none focus:border-brand" />
          </label>
          <label className="text-sm text-muted">
            <span className="sr-only">Filter by subject</span>
            <select value={subjectFilter} onChange={(event) => { setSubjectFilter(event.target.value); setThemeFilter('') }}
              className="h-full min-h-11 rounded-lg border border-line bg-surface px-3 text-zinc-100">
              <option value="">All subjects ({bookmarks.length})</option>
              {subjects.map(([subject, count]) => <option key={subject} value={subject}>{subject} ({count})</option>)}
            </select>
          </label>
          <label className="text-sm text-muted">
            <span className="sr-only">Filter by theme</span>
            <select value={themeFilter} onChange={(event) => setThemeFilter(event.target.value)}
              className="h-full min-h-11 rounded-lg border border-line bg-surface px-3 text-zinc-100">
              <option value="">All themes</option>
              {themes.map((theme) => <option key={theme} value={theme}>{theme}</option>)}
            </select>
          </label>
        </div>
        <div className="mt-4 flex flex-wrap items-center gap-3 border-t border-line pt-4">
          <label className="flex items-center gap-2 text-sm text-zinc-300">
            <input type="checkbox" checked={shuffle} onChange={(event) => setShuffle(event.target.checked)} />
            Shuffle questions
          </label>
          <label className="text-sm text-zinc-300">Question limit
            <select value={limit} onChange={(event) => setLimit(event.target.value)} className="ml-2 rounded-lg border border-line bg-surface px-2 py-2 text-zinc-100">
              <option value="all">All filtered</option><option value="10">10</option><option value="25">25</option>
            </select>
          </label>
          <label className="text-sm text-zinc-300">Practice preset
            <select value={practicePreset} onChange={(event) => setPracticePreset(event.target.value)} className="ml-2 rounded-lg border border-line bg-surface px-2 py-2 text-zinc-100">
              <option value="all">All</option><option value="incorrect">Previously incorrect first</option>
              <option value="unmastered">Unmastered only</option><option value="least-recent">Least recently practiced</option>
            </select>
          </label>
          <label className="text-sm text-zinc-300">Timer
            <select value={timer} onChange={(event) => setTimer(event.target.value)} className="ml-2 rounded-lg border border-line bg-surface px-2 py-2 text-zinc-100">
              <option value="0">Untimed</option><option value="600">10 minutes</option><option value="1500">25 minutes</option>
            </select>
          </label>
          <button type="button" onClick={startPractice} disabled={!practiceSelection.length}
            className="ml-auto flex items-center gap-2 rounded-lg bg-brand px-4 py-2.5 text-sm font-bold text-zinc-950 disabled:opacity-40">
            <Play size={16} /> Practice filtered ({practiceSelection.length})
          </button>
        </div>
      </section>

      {loading ? <p className="rounded-xl border border-line bg-ink p-8 text-center text-muted">Loading bookmarks...</p>
        : filtered.length === 0 ? <p className="rounded-xl border border-dashed border-line bg-ink p-8 text-center text-muted">No bookmarked questions match these filters.</p>
        : <div className="space-y-4">{filtered.map((bookmark) => (
          <BookmarkCard key={bookmark.id} bookmark={bookmark}
            expanded={expanded.has(bookmark.id)}
            onToggleExpanded={() => setExpanded((current) => {
              const next = new Set(current)
              if (next.has(bookmark.id)) next.delete(bookmark.id)
              else next.add(bookmark.id)
              return next
            })}
            onRemove={() => void remove(bookmark)}
            onMetadata={(subject, theme) => void saveMetadata(bookmark, subject, theme)}
            onMastery={(status) => void setMastery(bookmark, status)} />
        ))}</div>}
    </div>
  )
}

function BookmarkCard({ bookmark, expanded, onToggleExpanded, onRemove, onMetadata, onMastery }: {
  bookmark: BookmarkedQuestion
  expanded: boolean
  onToggleExpanded: () => void
  onRemove: () => void
  onMetadata: (subject: string, theme: string) => void
  onMastery: (status: MasteryStatus) => void
}) {
  const [subject, setSubject] = useState(bookmark.subject)
  const [theme, setTheme] = useState(bookmark.theme ?? '')

  return (
    <article className="rounded-xl border border-line bg-ink p-5 shadow-card">
      <div className="mb-3 flex flex-wrap items-center gap-2">
        <label className="sr-only" htmlFor={`subject-${bookmark.id}`}>Subject</label>
        <input id={`subject-${bookmark.id}`} value={subject} onChange={(event) => setSubject(event.target.value)}
          onBlur={() => onMetadata(subject, theme)} className="w-40 rounded-md border border-blue-400/20 bg-blue-500/10 px-2 py-1 text-xs font-bold text-blue-200" />
        <label className="sr-only" htmlFor={`theme-${bookmark.id}`}>Theme</label>
        <input id={`theme-${bookmark.id}`} value={theme} placeholder="General" onChange={(event) => setTheme(event.target.value)}
          onBlur={() => onMetadata(subject, theme)} className="w-40 rounded-md border border-brand/20 bg-brand/10 px-2 py-1 text-xs font-bold text-brand" />
        <span className="ml-auto text-xs text-muted">From: {bookmark.source_quiz_title}</span>
      </div>
      <h2 className="whitespace-pre-wrap font-semibold leading-7 text-zinc-100">{bookmark.question_data.question}</h2>
      <div className="mt-4 flex flex-wrap items-center gap-3">
        <label className="text-xs font-semibold text-muted">Mastery
          <select value={bookmark.mastery_status} onChange={(event) => onMastery(event.target.value as MasteryStatus)}
            className="ml-2 rounded-md border border-line bg-surface px-2 py-1.5 text-zinc-100">
            <option value="saved">Saved</option><option value="reviewed">Reviewed</option><option value="mastered">Mastered</option>
          </select>
        </label>
        <span className="text-xs text-muted">Incorrect: {bookmark.incorrect_count}</span>
        <button type="button" onClick={onToggleExpanded} aria-expanded={expanded} className="text-sm font-bold text-brand">
          {expanded ? 'Hide answer' : 'Show answer & explanation'}
        </button>
        <button type="button" onClick={onRemove} className="ml-auto flex items-center gap-1 text-sm font-bold text-red-300"><Trash2 size={15} /> Remove</button>
      </div>
      {expanded && (
        <div className="mt-4 rounded-lg border border-line bg-surface p-4">
          <p className="font-bold text-emerald-300">{bookmark.question_data.options[bookmark.question_data.correctIndex]}</p>
          <p className="mt-2 whitespace-pre-wrap text-sm leading-6 text-muted">{bookmark.question_data.explanation}</p>
        </div>
      )}
    </article>
  )
}
