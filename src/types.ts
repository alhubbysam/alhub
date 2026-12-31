export type Locale = 'si' | 'en'

export type Text = {
  si: string
  en: string
}

export type SubjectId = 'chemistry' | 'physics' | 'pure-maths' | 'applied-maths'

export type Question = {
  id: string
  prompt: Text
  choices: Text[]
  answer: number
  why: Text
}

export type Unit = {
  id: string
  title: Text
  summary: Text
  points: Text[]
  example: Text
  questions: Question[]
}

export type Subject = {
  id: SubjectId
  title: Text
  about: Text
  units: Unit[]
}

export type Task = {
  id: string
  text: string
  done: boolean
}

export type QuizScore = {
  correct: number
  total: number
}

export type StudyProgress = {
  doneUnits: string[]
  scores: Record<string, QuizScore>
  tasks: Task[]
  lastKey: string | null
}
