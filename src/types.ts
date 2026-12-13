export interface QuizQuestion {
  id?: number | string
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
  auto_submitted: boolean
  completed_at: string
  quiz_title?: string
  quiz_data?: QuizData
}
