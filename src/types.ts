export interface QuizQuestion {
  id?: number | string
  tag?: string
  question: string
  options: string[]
  correctIndex: number
  explanation: string
}

export interface QuizData {
  title: string
  description?: string
  questions: QuizQuestion[]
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
}
