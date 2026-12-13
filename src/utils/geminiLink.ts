import type { QuizQuestion } from '../types'

export function buildGeminiPrompt(question: QuizQuestion): string {
  const formattedOptions = question.options
    .map((option, index) => `${index + 1}. ${option}`)
    .join('\n')

  return `Explain this MCQ in detail, clarify why the correct option is right and why the other options are incorrect, and connect this topic to any recent current affairs or real-world developments:

Question: ${question.question}
Options:
${formattedOptions}
Correct Answer: ${question.options[question.correctIndex]}
Given Explanation: ${question.explanation}`
}

export async function openGemini(question: QuizQuestion): Promise<void> {
  const prompt = buildGeminiPrompt(question)
  await navigator.clipboard.writeText(prompt)
  window.open(
    `https://gemini.google.com/app?q=${encodeURIComponent(prompt)}`,
    '_blank',
    'noopener,noreferrer',
  )
}
