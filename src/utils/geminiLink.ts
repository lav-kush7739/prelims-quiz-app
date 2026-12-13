import type { QuizQuestion } from '../types'

export function buildGeminiPrompt(question: QuizQuestion): string {
  const formattedOptions = question.options
    .map((option, index) => `${String.fromCharCode(65 + index)}) ${option}`)
    .join('\n')
  const correctLetter = String.fromCharCode(65 + question.correctIndex).toLowerCase()

  return `ROLE: You are a UPSC Prelims subject matter expert.
TASK: Analyse the MCQ below (direct knowledge + strategic guessing). Follow the output format exactly.

HARD RULES (read first)
1. Always search the internet. Fact-check every sentence. Never use Wikipedia or Wikimedia.
2. Source of truth for the answer key: the "Answer (official key)" given with the question below.
3. Simple English (6th standard level). Each point 15-25 words. Factual, academic tone.
4. Start with a one-line verdict: is the given key right or wrong?

OUTPUT FORMAT

# Verdict
- Key status: correct / wrong / disputed / dropped. State the reason in one line.

# Explanation
- Correct answer (letter): why it is correct.
- For each other option: Characteristic, Reason for incorrectness, Framing (what change would make it correct).
- Statement-based questions: judge each statement separately.

# Logical guess
- Bullet points, how a non-expert aspirant would guess using common sense and general knowledge.

# Why Was This Question Asked?
1. In news now or when asked? 2. PYQ theme? 3. Unique concept? 4. Other reason.
Difficulty: Hard (obscure fact) / Moderate (not in NCERT, solvable by logic) / Easy (PYQ theme or NCERT) / Common sense.

---

THE QUESTION
${question.question}
Options:
${formattedOptions}
Answer (official key): (${correctLetter}) ${question.options[question.correctIndex]}`
}

export async function openGemini(question: QuizQuestion): Promise<void> {
  const prompt = buildGeminiPrompt(question)
  window.open(
    `https://www.google.com/search?udm=50&q=${encodeURIComponent(prompt)}`,
    '_blank',
    'noopener,noreferrer',
  )
  await navigator.clipboard.writeText(prompt)
}
