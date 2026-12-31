
export type UserRole = 'student' | 'admin'

export type LanguagePreference = 'si-en' | 'si' | 'en'

export type ALevelGrade = 12 | 13

// ==============================
// STUDENT PROFILE
// ==============================

export interface StudentProfile {
  uid: string
  displayName: string
  email: string
  role: UserRole
  language: LanguagePreference

  provider: string
  emailVerified: boolean
  createdAt: string
  lastSignInAt: string

  academicYear?: 2027 | 2028 | 2029
  photoURL?: string
  updatedAt?: string
}

// ==============================
// SUBJECTS
// ==============================

export type SubjectKey =
  | 'pure-maths'
  | 'applied-maths'
  | 'physics'
  | 'chemistry'

export interface Subject {
  id: SubjectKey
  titleSi: string
  titleEn: string
  descriptionSi: string
  descriptionEn?: string
  order: number
  published: boolean
}

// ==============================
// SYLLABUS UNITS
// ==============================

export interface Unit {
  id: string
  subjectId: SubjectKey

  titleSi: string
  titleEn: string

  grade: ALevelGrade

  descriptionSi?: string
  descriptionEn?: string

  order: number
  published: boolean
}

// ==============================
// LESSON RESOURCES
// ==============================

export type ResourceType =
  | 'pdf'
  | 'video'
  | 'image'
  | 'document'
  | 'link'
  | 'interactive'

export interface LessonResource {
  id: string
  titleSi: string
  titleEn: string

  type: ResourceType

  descriptionSi?: string
  descriptionEn?: string

  sourceName?: string
  pageNumber?: number

  url?: string
  storagePath?: string

  order: number
}

// ==============================
// LESSONS
// ==============================

export interface Lesson {
  id: string
  unitId: string

  titleSi: string
  titleEn: string

  summarySi: string
  summaryEn?: string

  contentSi: string
  contentEn?: string

  keyTerms?: {
    si: string
    en: string
  }[]

  resources?: LessonResource[]

  estimatedMinutes?: number

  order: number
  published: boolean
}

// ==============================
// STUDY PROGRESS
// ==============================

export interface StudyProgress {
  id: string
  uid: string
  subjectId: SubjectKey
  lessonId: string

  status: 'not-started' | 'in-progress' | 'completed'

  completedAt?: string
  updatedAt: string
}

// ==============================
// STUDENT SUPPORT
// ==============================

export interface HelpTicket {
  id: string
  uid: string
  subject: string
  message: string
  status: 'open' | 'answered' | 'closed'
  createdAt: string
  updatedAt: string
}

export interface HelpReply {
  id: string
  senderUid: string
  senderRole: UserRole
  message: string
  createdAt: string
}

// ==============================
// NOTIFICATIONS
// ==============================

export interface UserNotification {
  id: string
  recipientUid: string

  titleSi: string
  bodySi: string

  type:
    | 'help-reply'
    | 'announcement'
    | 'study-reminder'
    | 'system'

  read: boolean
  relatedId?: string
  createdAt: string
}

// ==============================
// KNOWLEDGE BASE
// ==============================

export interface KnowledgeArticle {
  id: string
  titleSi: string
  titleEn: string

  audience: ('students' | 'parents' | 'teachers')[]

  category:
    | 'technology'
    | 'health-education'
    | 'study-skills'
    | 'digital-safety'

  contentSi: string

  status: 'draft' | 'published'

  createdAt: string
  updatedAt: string
}
