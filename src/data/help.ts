import type { Question, Text, Unit } from '../types'

export function t(si: string, en: string): Text {
  return { si, en }
}

export function unit(
  id: string,
  title: Text,
  summary: Text,
  points: Text[],
  example: Text,
  questions: Question[],
): Unit {
  return { id, title, summary, points, example, questions }
}

export function q(
  id: string,
  prompt: Text,
  choices: Text[],
  answer: number,
  why: Text,
): Question {
  return { id, prompt, choices, answer, why }
}
