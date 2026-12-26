import { supabase } from './supabase'
import type { BookmarkedQuestion, BookmarkInput, MasteryStatus, QuizQuestion } from '../types'

function storageKey(userId: string) {
  return `prelims-quiz-bookmarks:${userId}`
}

export function bookmarkKey(question: Pick<QuizQuestion, 'question' | 'options'>) {
  return `${question.question.trim().toLocaleLowerCase()}|${JSON.stringify(question.options)}`
}

export function toBookmarkInput(
  question: QuizQuestion,
  sourceQuizId: string | null,
  sourceQuizTitle: string,
): BookmarkInput {
  return {
    source_quiz_id: sourceQuizId,
    source_quiz_title: sourceQuizTitle,
    source_question_id: question.id === undefined ? null : String(question.id),
    subject: question.subject?.trim() || 'Uncategorized',
    theme: question.theme?.trim() || question.tag?.trim() || null,
    question_data: question,
  }
}

function readLocalBookmarks(userId: string): BookmarkedQuestion[] {
  const raw = localStorage.getItem(storageKey(userId))
  if (!raw) return []
  const parsed: unknown = JSON.parse(raw)
  if (!Array.isArray(parsed)) throw new Error('Saved local bookmarks have an invalid format.')
  return parsed as BookmarkedQuestion[]
}

function writeLocalBookmarks(userId: string, bookmarks: BookmarkedQuestion[]) {
  localStorage.setItem(storageKey(userId), JSON.stringify(bookmarks))
}

export async function loadBookmarks(userId: string): Promise<BookmarkedQuestion[]> {
  if (!supabase) return readLocalBookmarks(userId)
  const { data, error } = await supabase
    .from('bookmarked_questions')
    .select('*')
    .order('created_at', { ascending: false })
  if (error) throw error
  return (data ?? []) as BookmarkedQuestion[]
}

export async function saveBookmarks(userId: string, inputs: BookmarkInput[]): Promise<void> {
  if (inputs.length === 0) return
  if (!supabase) {
    const current = readLocalBookmarks(userId)
    const byQuestion = new Map(current.map((bookmark) => [bookmarkKey(bookmark.question_data), bookmark]))
    for (const input of inputs) {
      const key = bookmarkKey(input.question_data)
      const existing = byQuestion.get(key)
      byQuestion.set(key, existing
        ? {
            ...existing,
            ...input,
            subject: existing.subject,
            theme: existing.theme,
            mastery_status: existing.mastery_status,
            last_answered_correctly: input.last_answered_correctly ?? existing.last_answered_correctly,
            incorrect_count: existing.incorrect_count + (input.incorrect_count ?? 0),
            last_practiced_at: input.last_practiced_at ?? existing.last_practiced_at,
            updated_at: new Date().toISOString(),
          }
        : {
            ...input,
            id: `local-${globalThis.crypto?.randomUUID?.() ?? Date.now()}`,
            user_id: userId,
            mastery_status: input.mastery_status ?? 'saved',
            last_answered_correctly: input.last_answered_correctly ?? null,
            incorrect_count: input.incorrect_count ?? 0,
            last_practiced_at: input.last_practiced_at ?? null,
            created_at: new Date().toISOString(),
            updated_at: new Date().toISOString(),
          })
    }
    writeLocalBookmarks(userId, [...byQuestion.values()])
    return
  }

  const uniqueInputs = new Map<string, BookmarkInput>()
  for (const input of inputs) {
    const key = bookmarkKey(input.question_data)
    const previous = uniqueInputs.get(key)
    uniqueInputs.set(key, previous
      ? {
          ...input,
          incorrect_count: (previous.incorrect_count ?? 0) + (input.incorrect_count ?? 0),
        }
      : input)
  }
  const { error } = await supabase.rpc('save_bookmarked_questions', {
    p_bookmarks: [...uniqueInputs.values()].map((input) => ({
      ...input,
      source_question_id: input.source_question_id ?? null,
      theme: input.theme ?? null,
      last_answered_correctly: input.last_answered_correctly ?? null,
      incorrect_count: input.incorrect_count ?? 0,
      last_practiced_at: input.last_practiced_at ?? null,
    })),
  })
  if (error) throw error
}

export async function removeBookmark(userId: string, bookmarkId: string): Promise<void> {
  if (!supabase) {
    writeLocalBookmarks(userId, readLocalBookmarks(userId).filter((bookmark) => bookmark.id !== bookmarkId))
    return
  }
  const { error } = await supabase.from('bookmarked_questions').delete().eq('id', bookmarkId)
  if (error) throw error
}

export async function updateBookmarkMetadata(
  userId: string,
  bookmarkId: string,
  values: { subject?: string; theme?: string | null; mastery_status?: MasteryStatus },
): Promise<void> {
  const updates = { ...values, updated_at: new Date().toISOString() }
  if (!supabase) {
    const rows = readLocalBookmarks(userId).map((bookmark) =>
      bookmark.id === bookmarkId ? { ...bookmark, ...updates } : bookmark,
    )
    writeLocalBookmarks(userId, rows)
    return
  }
  const { error } = await supabase.from('bookmarked_questions').update(updates).eq('id', bookmarkId)
  if (error) throw error
}
