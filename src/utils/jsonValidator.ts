import type { QuizData, QuizQuestion } from '../types'

export function validateQuizJson(value: unknown): QuizData {
  if (!value || typeof value !== 'object') {
    throw new Error('The JSON file must contain an object.')
  }

  const root = value as Record<string, unknown>
  if (typeof root.title !== 'string' || !root.title.trim()) {
    throw new Error('Quiz title must be a non-empty string.')
  }
  if (!Array.isArray(root.questions) || root.questions.length === 0) {
    throw new Error('The "questions" field must be a non-empty array.')
  }

  const defaultSubject =
    typeof root.subject === 'string' && root.subject.trim()
      ? root.subject.trim()
      : 'Uncategorized'

  const questions = root.questions.map((raw, index): QuizQuestion => {
    if (!raw || typeof raw !== 'object') {
      throw new Error(`Question ${index + 1} must be an object.`)
    }
    const item = raw as Record<string, unknown>
    if (typeof item.question !== 'string' || !item.question.trim()) {
      throw new Error(`Question ${index + 1} needs a non-empty "question" field.`)
    }
    if (
      !Array.isArray(item.options) ||
      item.options.length < 2 ||
      item.options.length > 6 ||
      !item.options.every((option) => typeof option === 'string')
    ) {
      throw new Error(`Question ${index + 1} must have 2 to 6 text options.`)
    }
    if (
      typeof item.correctIndex !== 'number' ||
      !Number.isInteger(item.correctIndex) ||
      item.correctIndex < 0 ||
      item.correctIndex >= item.options.length
    ) {
      throw new Error(`Question ${index + 1} has an invalid "correctIndex".`)
    }

    const themeCandidates = [item.theme, item.microTheme, item.topic, item.tag]
    const theme = themeCandidates.find(
      (candidate): candidate is string => typeof candidate === 'string' && candidate.trim().length > 0,
    )?.trim()
    const subject = typeof item.subject === 'string' && item.subject.trim()
      ? item.subject.trim()
      : defaultSubject

    return {
      id: typeof item.id === 'number' || typeof item.id === 'string' ? item.id : index + 1,
      subject,
      theme,
      tag: theme,
      question: item.question.trim(),
      options: item.options as string[],
      correctIndex: item.correctIndex,
      explanation:
        typeof item.explanation === 'string' && item.explanation.trim()
          ? item.explanation.trim()
          : 'No explanation provided.',
    }
  })

  return {
    title: root.title.trim(),
    subject: defaultSubject,
    description:
      typeof root.description === 'string' && root.description.trim()
        ? root.description.trim()
        : undefined,
    questions,
  }
}

export const sampleQuiz: QuizData = {
  title: 'Indian Polity - Constitutional Amendments',
  subject: 'Indian Polity',
  description: 'A quick sample quiz for Indian Constitution basics.',
  questions: [
    {
      id: 1,
      subject: 'Indian Polity',
      tag: 'Constitutional Amendments',
      question: 'Which Article of the Indian Constitution deals with constitutional amendments?',
      options: ['Article 13', 'Article 32', 'Article 368', 'Article 356'],
      correctIndex: 2,
      explanation:
        'Article 368 in Part XX of the Constitution deals with Parliament’s powers and the procedure to amend the Constitution.',
    },
  ],
}
