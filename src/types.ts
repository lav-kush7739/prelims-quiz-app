export interface QuizQuestion {
  id?: number | string
  subject: string
  theme?: string
  tag?: string
  question: string
  options: string[]
  correctIndex: number
  explanation: string
}

export interface QuizData {
  title: string
  description?: string
  subject?: string
  questions: QuizQuestion[]
}

export type MasteryStatus = 'saved' | 'reviewed' | 'mastered'

export interface BookmarkInput {
  source_quiz_id: string | null
  source_quiz_title: string
  source_question_id: string | null
  subject: string
  theme: string | null
  question_data: QuizQuestion
  mastery_status?: MasteryStatus
  last_answered_correctly?: boolean | null
  incorrect_count?: number
  last_practiced_at?: string | null
}

export interface BookmarkedQuestion extends BookmarkInput {
  id: string
  user_id: string
  mastery_status: MasteryStatus
  last_answered_correctly: boolean | null
  incorrect_count: number
  last_practiced_at: string | null
  created_at: string
  updated_at: string
}

export interface SavedQuiz {
  id: string
  user_id: string
  title: string
  description: string | null
  question_count: number
  quiz_data: QuizData
  created_at: string
}

export interface QuizAttempt {
  id: string
  quiz_id: string
  score: number
  total_questions: number
  time_taken_seconds: number
  timer_limit_seconds: number
  user_answers: Record<string, number>
  quiz_data?: QuizData
  quiz_data_is_snapshot?: boolean
  auto_submitted: boolean
  completed_at: string
  quiz_title?: string
  save_error?: string
  bookmark_save_error?: string
}
