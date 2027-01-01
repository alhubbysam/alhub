import { syllabusEntries } from './data/syllabus'
import type { SyllabusGrade } from './data/syllabus'
import { useEffect, useMemo, useState } from 'react'
import type { FormEvent } from 'react'
import {
  Activity, Atom, BookOpen, Bookmark, CalendarDays, Check, ChevronDown,
  ChevronRight, CircleHelp, ClipboardList, FlaskConical, GraduationCap,
  Home, Languages, Menu, Moon, Search, Settings, Sun, Target,
  TrendingUp, UserRound, X, Zap, Clock3, Beaker, Play, Mail, ShieldCheck,
} from 'lucide-react'
import './App.css'
import { useAuth } from './contexts/AuthContext'
import { subjects as subjectData } from './data/subjects'
import type { SubjectKey, StudyProgress } from './types/database'
import {
  subscribeToTasks, addStudyTask, toggleStudyTask, deleteStudyTask,
} from './firebase/tasks'
import type { StudyTask } from './firebase/tasks'
import { subscribeToProgress, updateLessonProgress } from './firebase/progress'
import { subscribeToBookmarks, addBookmark, removeBookmark } from './firebase/bookmarks'
import type { StudentBookmark } from './firebase/bookmarks'
import { updateStudentProfile } from './firebase/profiles'

type Locale = 'si' | 'en'
type Page = 'overview' | 'subjects' | 'planner' | 'practicals' | 'progress' | 'bookmarks' | 'settings'

const copy = {
  si: {
    dashboard: 'ශිෂ්‍ය Dashboard', overview: 'සමස්ත දසුන', subjects: 'විෂයයන්', planner: 'අධ්‍යයන සැලැස්ම', practicals: 'Virtual Practicals', progress: 'මගේ ප්‍රගතිය', bookmarks: 'සුරැකි පාඩම්', settings: 'සැකසුම්',
    welcome: 'ආයුබෝවන්!', subtitle: 'අද ඔබේ ඉගෙනුම් ගමන ඉදිරියට ගෙන යමු.', overall: 'සමස්ත Syllabus ප්‍රගතිය', completed: 'සම්පූර්ණ කළ පාඩම්', study: 'මෙම සතියේ අධ්‍යයනය', days: 'විභාගයට ඉතිරි දින', roadmap: 'ඔබේ දෙවසරක ඉගෙනුම් මාර්ගය', roadmapSub: '2029 අගෝස්තු පළමු සතියේ A/L විභාගය ඉලක්ක කරගෙන', subjectsTitle: 'ඔබේ ප්‍රධාන අධ්‍යයන අංශ', viewAll: 'සියල්ල බලන්න', weekly: 'සතිපතා අධ්‍යයන කාලය', hours: 'පැය', upcoming: 'අද කළ යුතු දේ', addTask: 'කාර්යයක් එක් කරන්න', taskPlaceholder: 'අද ඉගෙනීමට ඇති දේ ලියන්න', saved: 'සුරැකි', target: 'Syllabus අවසන් කිරීමේ ඉලක්කය', targetDate: '2029 පෙබරවාරි අවසානය', beforeExam: 'විභාගයට මාස 6කට පෙර', pure: 'ශුද්ධ ගණිතය', applied: 'ව්‍යවහාරික ගණිතය', physics: 'භෞතික විද්‍යාව', chemistry: 'රසායන විද්‍යාව', continue: 'ඉගෙනීම ආරම්භ කරන්න', account: 'ශිෂ්‍ය ගිණුම', login: 'ඇතුළු වන්න', register: 'ගිණුමක් සාදන්න', demo: 'Demo profile', name: 'නම', email: 'Email ලිපිනය', password: 'මුරපදය', close: 'වසන්න', create: 'Demo ගිණුම සාදන්න', profileNote: 'මෙය දැනට UI demo එකකි. සැබෑ ගිණුම් Firebase සම්බන්ධ කළ පසු සක්‍රිය වේ.', search: 'පාඩම් හෝ විෂය සොයන්න...', all: 'සියල්ල', learn: 'පාඩම් බලන්න', labsTitle: 'අන්තර්ක්‍රියාකාරී විද්‍යාගාර', labsSub: 'ආරක්ෂිත virtual simulation මඟින් සංකල්ප අත්හදා බලන්න.', physicsLab: 'Physics Virtual Lab', chemistryLab: 'Chemistry Virtual Lab', coming: 'ඉදිරියේදී සකස් කරමින්', settingsTitle: 'ඔබේ අත්දැකීම සකස් කරන්න', language: 'භාෂාව', appearance: 'පෙනුම', light: 'Light', dark: 'Dark', notifications: 'දැනුම්දීම්', chartNote: 'මෙම දත්ත demo අගයන් වේ. සැබෑ ප්‍රගතිය පාඩම් සම්පූර්ණ කළ විට යාවත්කාලීන වේ.',
  },
  en: {
    dashboard: 'Student Dashboard', overview: 'Overview', subjects: 'Subjects', planner: 'Study Planner', practicals: 'Virtual Practicals', progress: 'My Progress', bookmarks: 'Bookmarks', settings: 'Settings',
    welcome: 'Welcome back!', subtitle: 'Let’s make progress on your learning journey today.', overall: 'Overall syllabus progress', completed: 'Lessons completed', study: 'Study time this week', days: 'Days until exam', roadmap: 'Your two-year learning roadmap', roadmapSub: 'Targeting the A/L examination in the first week of August 2029', subjectsTitle: 'Your learning areas', viewAll: 'View all', weekly: 'Weekly study hours', hours: 'hours', upcoming: 'Today’s tasks', addTask: 'Add task', taskPlaceholder: 'Write a study task...', saved: 'Saved', target: 'Syllabus completion target', targetDate: 'End of February 2029', beforeExam: '6 months before the exam', pure: 'Pure Mathematics', applied: 'Applied Mathematics', physics: 'Physics', chemistry: 'Chemistry', continue: 'Continue learning', account: 'Student account', login: 'Sign in', register: 'Create account', demo: 'Demo profile', name: 'Name', email: 'Email address', password: 'Password', close: 'Close', create: 'Create demo account', profileNote: 'This is currently a UI demo. Real accounts will be enabled after Firebase is connected.', search: 'Search lessons or subjects...', all: 'All', learn: 'Explore lessons', labsTitle: 'Interactive science labs', labsSub: 'Explore concepts through safe virtual simulations.', physicsLab: 'Physics Virtual Lab', chemistryLab: 'Chemistry Virtual Lab', coming: 'In development', settingsTitle: 'Personalise your experience', language: 'Language', appearance: 'Appearance', light: 'Light', dark: 'Dark', notifications: 'Notifications', chartNote: 'These are sample values. Real progress will update as lessons are completed.',
  },
}

const subjectPresentation: Record<
  SubjectKey,
  { icon: typeof Atom; color: string; progress: number }
> = {
  'pure-maths': { icon: Atom, color: 'violet', progress: 12 },
  'applied-maths': { icon: Activity, color: 'blue', progress: 8 },
  physics: { icon: Zap, color: 'cyan', progress: 6 },
  chemistry: { icon: FlaskConical, color: 'orange', progress: 5 },
}

const subjects = subjectData.map((subject) => {
  const presentation = subjectPresentation[subject.id]

  return {
    id: subject.id,
    icon: presentation.icon,
    color: presentation.color,
    si: subject.titleSi,
    en: subject.titleEn,
    descSi: subject.descriptionSi,
    descEn: subject.descriptionEn ?? subject.descriptionSi,
    progress: 0,
    units: 0,
  }
})

const roadmap = [
  { date: 'Jan – Jun 2027', si: 'මූලික සංකල්ප සහ Grade 12 ආරම්භය', en: 'Foundations and start Grade 12 content', tag: 'Foundation', state: 'current' },
  { date: 'Jul – Dec 2027', si: 'Grade 12 විෂය කොටස් ඉදිරියට ගෙන යාම', en: 'Continue Grade 12 syllabus coverage', tag: 'Build', state: 'future' },
  { date: 'Jan – Jun 2028', si: 'Grade 13 අන්තර්ගතය සහ ප්‍රධාන ඒකක', en: 'Grade 13 content and major units', tag: 'Advance', state: 'future' },
  { date: 'Jul – Dec 2028', si: 'ඉතිරි ඒකක, ව්‍යුහගත ප්‍රශ්න සහ පුහුණුව', en: 'Remaining units, structured questions and practice', tag: 'Complete', state: 'future' },
  { date: 'Jan – Feb 2029', si: 'සම්පූර්ණ විෂය නිර්දේශය අවසන් කිරීම', en: 'Finish the complete syllabus', tag: 'Syllabus deadline', state: 'target' },
  { date: 'Mar – Jul 2029', si: 'Revision, Past Papers සහ timed papers', en: 'Revision, past papers and timed exams', tag: 'Final revision', state: 'future' },
]

const daysUntilExam = Math.max(
  0,
  Math.ceil(
    (new Date('2029-08-04T00:00:00').getTime() -
      new Date().setHours(0, 0, 0, 0)) / 86400000
  )
)

function App() {
  const [selectedGrade, setSelectedGrade] = useState<SyllabusGrade>(12)
  const [expandedEntryId, setExpandedEntryId] = useState<string | null>(null)
  const [selectedLesson, setSelectedLesson] = useState<{ entryId: string; lessonId: string } | null>(null)
  const [locale, setLocale] = useState<Locale>(() => (localStorage.getItem('alhub-locale') as Locale) || 'si')
  const [dark, setDark] = useState(() => localStorage.getItem('alhub-theme') !== 'light')
  const [page, setPage] = useState<Page>('overview')
  const [mobileOpen, setMobileOpen] = useState(false)
  const [modal, setModal] = useState(false)
  const [search, setSearch] = useState('')
  const [tasks, setTasks] = useState<StudyTask[]>([])
  const [progress, setProgress] = useState<StudyProgress[]>([])
  const [bookmarks, setBookmarks] = useState<StudentBookmark[]>([])
  const [taskError, setTaskError] = useState('')
  const [newTask, setNewTask] = useState('')
  const [studentName, setStudentName] = useState(localStorage.getItem('alhub-student') || '')
  const [formName, setFormName] = useState('')
  const [formEmail, setFormEmail] = useState('')
  const [formPassword, setFormPassword] = useState('')
  const [authMode, setAuthMode] = useState<'register' | 'login'>('register')
  const [authError, setAuthError] = useState('')
  const [authBusy, setAuthBusy] = useState(false)
  const [linkPassword, setLinkPassword] = useState('')
  const [linkError, setLinkError] = useState('')
  const [linkBusy, setLinkBusy] = useState(false)
  const [linkSuccess, setLinkSuccess] = useState(false)

  const {
    user,
    profile,
    register,
    login,
    loginWithGoogle,
    linkEmailPassword,
    logout,
    refreshProfile,
  } = useAuth()

  const t = copy[locale]

  useEffect(() => {
    setStudentName(profile?.displayName || '')
  }, [profile])

  useEffect(() => {
    localStorage.setItem('alhub-locale', locale)
  }, [locale])

  useEffect(() => {
    localStorage.setItem('alhub-theme', dark ? 'dark' : 'light')
    document.documentElement.classList.toggle('dark', dark)
  }, [dark])

  useEffect(() => {
    if (!user) {
      setTasks([])
      setTaskError('')
      return
    }
    return subscribeToTasks(user.uid, setTasks, (error: Error) => {
      console.error('Tasks loading failed:', error)
      setTaskError(locale === 'si' ? 'කාර්යයන් ලබාගත නොහැක.' : 'Unable to load study tasks.')
    })
  }, [user?.uid])

  useEffect(() => {
    if (!user) {
      setProgress([])
      return
    }
    return subscribeToProgress(user.uid, setProgress, (error: Error) => {
      console.error('Progress loading failed:', error)
    })
  }, [user?.uid])

  useEffect(() => {
    if (!user) {
      setBookmarks([])
      return
    }
    return subscribeToBookmarks(user.uid, setBookmarks, (error: Error) => {
      console.error('Bookmarks loading failed:', error)
    })
  }, [user?.uid])

  useEffect(() => {
    if (!user || !profile) return
    const language = locale === 'si' ? 'si' : 'en'
    if (profile.language === language) return
    updateStudentProfile(user.uid, { language })
      .then(() => refreshProfile())
      .catch((error: Error) => console.error('Language preference update failed:', error))
  }, [locale, user?.uid, profile?.language])

  const navItems = useMemo(() => [
    { id: 'overview' as Page, label: t.overview, icon: Home },
    { id: 'subjects' as Page, label: t.subjects, icon: BookOpen },
    { id: 'planner' as Page, label: t.planner, icon: CalendarDays },
    { id: 'practicals' as Page, label: t.practicals, icon: Beaker },
    { id: 'progress' as Page, label: t.progress, icon: TrendingUp },
    { id: 'bookmarks' as Page, label: t.bookmarks, icon: Bookmark },
  ], [t])

  const changePage = (next: Page) => {
    setPage(next)
    setMobileOpen(false)
    setSearch('')
  }

  const addTask = async () => {
    if (!newTask.trim()) return
    if (!user) {
      setModal(true)
      return
    }
    try {
      setTaskError('')
      await addStudyTask(user.uid, newTask)
      setNewTask('')
    } catch (error: unknown) {
      console.error('Task creation failed:', error)
      setTaskError(locale === 'si' ? 'කාර්යය සුරැකිය නොහැක.' : 'Unable to save task. Please try again.')
    }
  }

  const handleTaskToggle = async (task: StudyTask) => {
    if (!user) return
    try {
      setTaskError('')
      await toggleStudyTask(user.uid, task.id, !task.done)
    } catch (error: unknown) {
      console.error('Task update failed:', error)
      setTaskError(locale === 'si' ? 'කාර්යය යාවත්කාලීන කළ නොහැක.' : 'Unable to update task.')
    }
  }

  const handleTaskDelete = async (taskId: string) => {
    if (!user) return
    try {
      setTaskError('')
      await deleteStudyTask(user.uid, taskId)
    } catch (error: unknown) {
      console.error('Task deletion failed:', error)
      setTaskError(locale === 'si' ? 'කාර්යය මකා දැමිය නොහැක.' : 'Unable to delete task.')
    }
  }

  const completedLessons = progress.filter(
    (item) => item.status === 'completed'
  ).length
  const inProgressLessons = progress.filter(
    (item) => item.status === 'in-progress'
  ).length
  const pendingTasks = tasks.filter((task) => !task.done).length
  const recentStudyActivity = [...progress]
    .filter((item) => item.status !== 'not-started')
    .sort((a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime())
    .slice(0, 4)

  const getSubjectName = (subjectId: SubjectKey) => {
    const subject = subjectData.find((item) => item.id === subjectId)
    return subject
      ? (locale === 'si' ? subject.titleSi : subject.titleEn)
      : subjectId
  }

  const activeLessonEntry = selectedLesson
    ? syllabusEntries.find((entry) => entry.id === selectedLesson.entryId)
    : undefined
  const activeLesson = activeLessonEntry?.lessons.find(
    (lesson) => lesson.id === selectedLesson?.lessonId
  )
  const activeLessonProgress = activeLesson
    ? progress.find((item) => item.lessonId === activeLesson.id)
    : undefined
  const activeLessonBookmark = activeLesson
    ? bookmarks.find((item) => item.lessonId === activeLesson.id)
    : undefined

  const getCompletedForSubject = (subjectId: SubjectKey) =>
    progress.filter(
      (item) => item.subjectId === subjectId && item.status === 'completed'
    ).length


  const handleAuthentication = async (e: FormEvent) => {
    e.preventDefault()
    setAuthError('')

    if (authBusy) return

    if (authMode === 'register' && !formName.trim()) {
      setAuthError(locale === 'si' ? 'ඔබේ නම ඇතුළත් කරන්න.' : 'Please enter your name.')
      return
    }

    setAuthBusy(true)

    try {
      if (authMode === 'register') {
        await register(
          formName.trim(),
          formEmail.trim(),
          formPassword,
          locale === 'si' ? 'si' : 'en'
        )
      } else {
        await login(formEmail.trim(), formPassword)
      }

      setFormName('')
      setFormEmail('')
      setFormPassword('')
      setAuthError('')
      setModal(false)
    } catch (error: unknown) {
      const code =
        typeof error === 'object' && error !== null && 'code' in error
          ? String(error.code)
          : ''

      const messages: Record<string, { si: string; en: string }> = {
        'auth/email-already-in-use': {
          si: 'මෙම Email ලිපිනයට දැනටමත් ගිණුමක් ඇත.',
          en: 'An account already exists with this email address.',
        },
        'auth/invalid-email': {
          si: 'Email ලිපිනය නිවැරදි නොවේ.',
          en: 'Please enter a valid email address.',
        },
        'auth/weak-password': {
          si: 'වඩාත් ශක්තිමත් මුරපදයක් භාවිතා කරන්න.',
          en: 'Please choose a stronger password.',
        },
        'auth/invalid-credential': {
          si: 'Email ලිපිනය හෝ මුරපදය වැරදියි.',
          en: 'Incorrect email address or password.',
        },
        'auth/user-not-found': {
          si: 'මෙම ගිණුම සොයාගත නොහැක.',
          en: 'No account was found with this email.',
        },
        'auth/wrong-password': {
          si: 'මුරපදය වැරදියි.',
          en: 'Incorrect password.',
        },
        'auth/too-many-requests': {
          si: 'උත්සාහයන් වැඩියි. පසුව නැවත උත්සාහ කරන්න.',
          en: 'Too many attempts. Please try again later.',
        },
        'auth/network-request-failed': {
          si: 'Network සම්බන්ධතාව පරීක්ෂා කරන්න.',
          en: 'Please check your internet connection.',
        },
        'auth/operation-not-allowed': {
          si: 'මෙම login ක්‍රමය Firebase Console තුළ සක්‍රිය කර නැත.',
          en: 'This sign-in method is not enabled in Firebase.',
        },
      }

      const message = messages[code]

      setAuthError(
        message
          ? message[locale]
          : locale === 'si'
            ? 'ගිණුම සැකසීමේදී දෝෂයක් ඇති විය. නැවත උත්සාහ කරන්න.'
            : 'Something went wrong. Please try again.'
      )

      console.error('Authentication error:', error)
    } finally {
      setAuthBusy(false)
    }
  }

  const handleGoogleAuthentication = async () => {
    if (authBusy) return

    setAuthError('')
    setAuthBusy(true)

    try {
      await loginWithGoogle(locale === 'si' ? 'si' : 'en')

      setModal(false)
      setFormName('')
      setFormEmail('')
      setFormPassword('')
    } catch (error: unknown) {
      const code =
        typeof error === 'object' && error !== null && 'code' in error
          ? String(error.code)
          : ''

      const messages: Record<string, { si: string; en: string }> = {
        'auth/popup-closed-by-user': {
          si: 'Google පිවිසුම් කවුළුව වසා ඇත.',
          en: 'Google sign-in was cancelled.',
        },
        'auth/popup-blocked': {
          si: 'Browser එක popup අවහිර කර ඇත. Popup අවසර ලබා දෙන්න.',
          en: 'Your browser blocked the sign-in popup. Allow popups and try again.',
        },
        'auth/account-exists-with-different-credential': {
          si: 'මෙම Email ලිපිනය වෙනත් login ක්‍රමයකින් ලියාපදිංචි වී ඇත.',
          en: 'An account already exists with this email using another sign-in method.',
        },
        'auth/operation-not-allowed': {
          si: 'Firebase තුළ Google login සක්‍රිය කර නැත.',
          en: 'Google sign-in is not enabled in Firebase.',
        },
        'auth/unauthorized-domain': {
          si: 'මෙම domain එක Firebase තුළ අවසර ලබා නැත.',
          en: 'This domain is not authorized in Firebase.',
        },
        'auth/network-request-failed': {
          si: 'Internet සම්බන්ධතාව පරීක්ෂා කරන්න.',
          en: 'Please check your internet connection.',
        },
      }

      setAuthError(
        messages[code]?.[locale] ??
        (locale === 'si'
          ? 'Google හරහා ඇතුළු වීම අසාර්ථක විය. නැවත උත්සාහ කරන්න.'
          : 'Google sign-in failed. Please try again.')
      )

      console.error('Google authentication error:', error)
    } finally {
      setAuthBusy(false)
    }
  }

  const handleLinkEmailPassword = async (e: FormEvent) => {
    e.preventDefault()

    if (linkBusy || !user?.email) return

    setLinkError('')
    setLinkSuccess(false)
    setLinkBusy(true)

    try {
      await linkEmailPassword(user.email, linkPassword)

      setLinkPassword('')
      setLinkSuccess(true)
    } catch (error: unknown) {
      const code =
        typeof error === 'object' && error !== null && 'code' in error
          ? String(error.code)
          : ''

      const messages: Record<string, string> = {
        'auth/weak-password': 'Please choose a stronger password.',
        'auth/email-already-in-use': 'This email is already linked to another account.',
        'auth/credential-already-in-use': 'This password credential is already used by another account.',
        'auth/provider-already-linked': 'Email and password are already linked.',
        'auth/requires-recent-login': 'Please sign out and sign in with Google again, then retry.',
        'auth/invalid-email': 'The account email address is invalid.',
        'auth/operation-not-allowed': 'Email and password sign-in is disabled in Firebase.',
      }

      setLinkError(
        messages[code] ||
        `Unable to link the account. Error: ${code || 'Unknown error'}`
      )

      console.error('Account linking error:', error)
    } finally {
      setLinkBusy(false)
    }
  }

  const handleLogout = async () => {
    try {
      await logout()
      setModal(false)
      setStudentName('')
    } catch (error) {
      console.error('Logout failed:', error)
      setAuthError(
        locale === 'si'
          ? 'Logout කිරීමේදී දෝෂයක් ඇති විය.'
          : 'Unable to sign out. Please try again.'
      )
    }
  }

  return (
    <div className={`app-shell ${dark ? 'theme-dark' : 'theme-light'}`}>
      <style>{`
        .snapshot-stats { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 10px; margin: 18px 0; }
        .snapshot-stats > div { min-width: 0; padding: 13px 10px; border: 1px solid var(--border, rgba(128,128,128,.18)); border-radius: 12px; background: var(--surface-soft, rgba(128,128,128,.06)); display: flex; flex-direction: column; gap: 4px; }
        .snapshot-number { font-size: 23px; line-height: 1.2; font-weight: 750; color: var(--text-primary, inherit); }
        .snapshot-label { font-size: 11px; color: var(--text-muted, #89909c); }
        .quick-actions { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 8px; }
        .quick-actions .outline-btn { width: 100%; min-height: 38px; display: flex; align-items: center; justify-content: center; gap: 7px; font-size: 12px; }
        .task-summary { margin: 10px 0 0; color: var(--text-muted, #89909c); font-size: 11px; }
        .activity-list { display: flex; flex-direction: column; gap: 0; margin-top: 8px; }
        .activity-row { display: flex; align-items: center; gap: 10px; padding: 10px 0; border-bottom: 1px solid var(--border, rgba(128,128,128,.14)); min-width: 0; }
        .activity-row:last-child { border-bottom: 0; padding-bottom: 0; }
        .activity-dot { width: 8px; height: 8px; flex: 0 0 8px; border-radius: 50%; background: #8792a2; }
        .activity-dot.completed { background: #27ae78; }
        .activity-dot.in-progress { background: #6595ed; }
        .activity-copy { display: flex; flex: 1; min-width: 0; flex-direction: column; gap: 3px; }
        .activity-copy strong { font-size: 12px; font-weight: 650; }
        .activity-copy span, .activity-row time { color: var(--text-muted, #89909c); font-size: 10px; }
        .activity-row time { white-space: nowrap; }
        @media (max-width: 520px) { .snapshot-stats { gap: 6px; } .snapshot-stats > div { padding: 10px 7px; } .snapshot-number { font-size: 20px; } .snapshot-label { font-size: 10px; } }
      `}</style>
      {mobileOpen && (
        <button
          className="mobile-scrim"
          aria-label="Close menu"
          onClick={() => setMobileOpen(false)}
        />
      )}

      <aside className={`sidebar ${mobileOpen ? 'sidebar-open' : ''}`}>
        <div className="brand">
          <div className="brand-mark"><GraduationCap size={23} /></div>
          <div>
            <strong>AL<span>HUB</span></strong>
            <small>උසස් පෙළ ඉගෙනුම් මධ්‍යස්ථානය</small>
          </div>
          <button
            className="mobile-close icon-btn"
            onClick={() => setMobileOpen(false)}
            aria-label="Close"
          >
            <X size={18} />
          </button>
        </div>

        <div className="side-label">
          {locale === 'si' ? 'ඉගෙනුම් මධ්‍යස්ථානය' : 'LEARNING SPACE'}
        </div>

        <nav className="side-nav">
          {navItems.map((item) => {
            const Icon = item.icon
            return (
              <button
                key={item.id}
                className={`nav-link ${page === item.id ? 'active' : ''}`}
                onClick={() => changePage(item.id)}
              >
                <Icon size={18} />
                <span>{item.label}</span>
                {page === item.id && <span className="active-dot" />}
              </button>
            )
          })}
        </nav>

        <div className="side-bottom">
          <div className="help-card">
            <div className="help-icon"><CircleHelp size={18} /></div>
            <strong>{locale === 'si' ? 'උදව් අවශ්‍යද?' : 'Need some help?'}</strong>
            <p>
              {locale === 'si'
                ? 'ඉගෙනුම් මධ්‍යස්ථානය භාවිතා කරන ආකාරය දැනගන්න.'
                : 'Learn how to use your learning space.'}
            </p>
            <button onClick={() => changePage('settings')}>
              {locale === 'si' ? 'සහාය බලන්න' : 'Get support'} <ChevronRight size={14} />
            </button>
          </div>
          <button className="nav-link" onClick={() => changePage('settings')}>
            <Settings size={18} />
            <span>{t.settings}</span>
          </button>
        </div>
      </aside>

      <main className="main-area">
        <header className="topbar">
          <div className="top-left">
            <button
              className="icon-btn menu-btn"
              onClick={() => setMobileOpen(true)}
              aria-label="Open menu"
            >
              <Menu size={20} />
            </button>
            <div className="breadcrumb">
              ALHUB <ChevronRight size={14} />
              <span>
                {navItems.find((n) => n.id === page)?.label ||
                  (page === 'settings' ? t.settings : t.overview)}
              </span>
            </div>
          </div>

          <div className="top-actions">
            <label className="search-box">
              <Search size={16} />
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder={t.search}
              />
              <kbd>⌘ K</kbd>
            </label>
            <button
              className="language-btn"
              onClick={() => setLocale(locale === 'si' ? 'en' : 'si')}
              title="Change language"
            >
              <Languages size={17} />
              <span>{locale === 'si' ? 'සිං' : 'EN'}</span>
            </button>
            <button
              className="icon-btn theme-toggle"
              onClick={() => setDark(!dark)}
              aria-label="Toggle theme"
            >
              {dark ? <Sun size={18} /> : <Moon size={18} />}
            </button>
            <button className="profile-btn" onClick={() => setModal(true)}>
              <span className="avatar">
                {studentName
                  ? studentName.slice(0, 1).toUpperCase()
                  : <UserRound size={17} />}
              </span>
              <span className="profile-name">{studentName || t.account}</span>
              <ChevronDown size={14} />
            </button>
          </div>
        </header>

        <div className="page-content">
          {page === 'overview' && <>
            <section className="welcome-row">
              <div>
                <div className="eyebrow">
                  <span className="eyebrow-dot" />
                  {locale === 'si' ? 'ඔබේ අධ්‍යයන අවකාශය' : 'YOUR PERSONAL LEARNING SPACE'}
                </div>
                <h1>
                  {studentName ? `${t.welcome} ${studentName}` : t.welcome}
                  {' '}<span className="wave">✦</span>
                </h1>
                <p>{t.subtitle}</p>
              </div>
              <button className="primary-btn" onClick={() => changePage('subjects')}>
                <BookOpen size={17} />{t.continue}<ChevronRight size={16} />
              </button>
            </section>

            <section className="stats-grid">
              <StatCard icon={<Target />} label={t.overall} value="—" note={locale === 'si' ? 'පාඩම් නාමාවලිය සකස් වෙමින්' : 'Lesson catalogue pending'} color="violet" />
              <StatCard icon={<BookOpen />} label={t.completed} value={String(completedLessons)} note={locale === 'si' ? 'සම්පූර්ණ කළ පාඩම්' : 'Completed lessons'} color="blue" />
              <StatCard icon={<Clock3 />} label={t.study} value="—" note={locale === 'si' ? 'කාලය මැනීම ඉදිරියේදී' : 'Time tracking coming later'} color="cyan" />
              <StatCard icon={<CalendarDays />} label={t.days} value={daysUntilExam.toLocaleString()} note="A/L · Aug 2029" color="orange" />
            </section>

            <section className="dashboard-grid">
              <div className="panel roadmap-panel">
                <div className="panel-heading">
                  <div>
                    <div className="eyebrow">YOUR LONG-TERM PLAN</div>
                    <h2>{t.roadmap}</h2>
                    <p>{t.roadmapSub}</p>
                  </div>
                  <button className="text-btn" onClick={() => changePage('planner')}>
                    {t.viewAll}<ChevronRight size={15} />
                  </button>
                </div>

                <div className="target-banner">
                  <div className="target-symbol"><Target size={19} /></div>
                  <div>
                    <strong>{t.target}</strong>
                    <span>{t.targetDate} · {t.beforeExam}</span>
                  </div>
                  <span className="target-status">{locale === 'si' ? 'ඉලක්කය' : 'TARGET'}</span>
                </div>

                <div className="roadmap-list">
                  {roadmap.map((item, i) => (
                    <div className={`roadmap-item ${item.state}`} key={item.date}>
                      <div className="roadmap-marker">
                        {item.state === 'current'
                          ? <span />
                          : item.state === 'target'
                            ? <Check size={13} />
                            : i + 1}
                      </div>
                      <div className="roadmap-copy">
                        <div className="roadmap-date">{item.date}</div>
                        <strong>{locale === 'si' ? item.si : item.en}</strong>
                      </div>
                      <span className="roadmap-tag">{item.tag}</span>
                    </div>
                  ))}
                </div>

                <p className="small-note">
                  {locale === 'si'
                    ? 'සටහන: මෙය මූලික කාලසටහනකි. නිල syllabus සහ resource books ලැබුණු පසු ඒකක අනුව නිවැරදි කරමු.'
                    : 'Note: This is a provisional timeline. We will map exact units after reviewing the official syllabus and resource books.'}
                </p>
              </div>

              <div className="right-stack">
                <div className="panel chart-panel">
                  <div className="panel-heading compact">
                    <div>
                      <div className="eyebrow">{locale === 'si' ? 'ඔබේ ඉගෙනුම් සාරාංශය' : 'YOUR STUDY SNAPSHOT'}</div>
                      <h2>{locale === 'si' ? 'ඔබේ ප්‍රගතිය' : 'Your progress'}</h2>
                      <p>{locale === 'si' ? 'ඔබ කළ වැඩවල සජීවී සාරාංශයක්' : 'A live summary of your learning activity'}</p>
                    </div>
                    <Activity size={20} className="muted-icon" />
                  </div>
                  <div className="snapshot-stats">
                    <div>
                      <span className="snapshot-number">{completedLessons}</span>
                      <span className="snapshot-label">{locale === 'si' ? 'සම්පූර්ණයි' : 'Completed'}</span>
                    </div>
                    <div>
                      <span className="snapshot-number">{inProgressLessons}</span>
                      <span className="snapshot-label">{locale === 'si' ? 'කරගෙන යයි' : 'In progress'}</span>
                    </div>
                    <div>
                      <span className="snapshot-number">{bookmarks.length}</span>
                      <span className="snapshot-label">{locale === 'si' ? 'සුරැකි' : 'Saved'}</span>
                    </div>
                  </div>
                  <div className="quick-actions">
                    <button className="outline-btn" onClick={() => changePage('subjects')}>
                      <BookOpen size={15} />{locale === 'si' ? 'විෂයයන්' : 'Subjects'}
                    </button>
                    <button className="outline-btn" onClick={() => changePage('planner')}>
                      <CalendarDays size={15} />{locale === 'si' ? 'සැලසුම' : 'Planner'}
                    </button>
                    <button className="outline-btn" onClick={() => changePage('practicals')}>
                      <Beaker size={15} />{locale === 'si' ? 'ප්‍රායෝගික' : 'Practicals'}
                    </button>
                    <button className="outline-btn" onClick={() => changePage('bookmarks')}>
                      <Bookmark size={15} />{locale === 'si' ? 'සුරැකි' : 'Bookmarks'}
                    </button>
                  </div>
                </div>

                <div className="panel tasks-panel">
                  <div className="panel-heading compact">
                    <div>
                      <h2>{t.upcoming}</h2>
                      <p>{locale === 'si' ? 'කුඩා පියවර, විශාල ප්‍රගතියක්' : 'Small steps add up'}</p>
                    </div>
                    <ClipboardList size={19} className="muted-icon" />
                  </div>
                  <div className="task-list">
                    {tasks.length === 0 && (
                      <p className="small-note">
                        {locale === 'si'
                          ? 'තවම කාර්යයන් නැත. අලුත් කාර්යයක් එක් කරන්න.'
                          : 'No tasks yet. Add your first study task.'}
                      </p>
                    )}
                    {tasks.map((task) => (
                      <div className={`task-row ${task.done ? 'task-done' : ''}`} key={task.id}>
                        <label>
                          <input type="checkbox" checked={task.done}
                            onChange={() => handleTaskToggle(task)} />
                          <span className="fake-check"><Check size={12} /></span>
                          <span>{task.text}</span>
                        </label>
                        <button className="icon-btn" type="button"
                          aria-label="Delete task"
                          onClick={() => handleTaskDelete(task.id)}>
                          <X size={14} />
                        </button>
                      </div>
                    ))}
                  </div>
                  {taskError && <p role="alert" style={{ color: '#ef6464' }}>{taskError}</p>}
                  <div className="add-task">
                    <input
                      value={newTask}
                      onChange={(e) => setNewTask(e.target.value)}
                      onKeyDown={(e) => e.key === 'Enter' && addTask()}
                      placeholder={t.taskPlaceholder}
                    />
                    <button onClick={addTask} aria-label={t.addTask}>+</button>
                  </div>
                  <p className="task-summary">
                    {locale === 'si'
                      ? `සම්පූර්ණ නොකළ කාර්යයන් ${pendingTasks}ක් ඇත.`
                      : `${pendingTasks} task${pendingTasks === 1 ? '' : 's'} remaining.`}
                  </p>
                </div>

                <div className="panel activity-panel">
                  <div className="panel-heading compact">
                    <div>
                      <h2>{locale === 'si' ? 'මෑතකාලීන ක්‍රියාකාරකම්' : 'Recent activity'}</h2>
                      <p>{locale === 'si' ? 'ඔබේ නවතම ඉගෙනුම් යාවත්කාලීන' : 'Your latest learning updates'}</p>
                    </div>
                    <Clock3 size={18} className="muted-icon" />
                  </div>
                  {recentStudyActivity.length === 0 ? (
                    <p className="small-note">
                      {locale === 'si'
                        ? 'ඔබ පාඩමක් ආරම්භ කළ විට හෝ සම්පූර්ණ කළ විට මෙහි පෙන්වනු ඇත.'
                        : 'Your recent learning updates will appear here when you start or complete lessons.'}
                    </p>
                  ) : (
                    <div className="activity-list">
                      {recentStudyActivity.map((item) => (
                        <div className="activity-row" key={item.id}>
                          <span className={`activity-dot ${item.status}`} />
                          <div className="activity-copy">
                            <strong>{getSubjectName(item.subjectId)}</strong>
                            <span>
                              {item.status === 'completed'
                                ? (locale === 'si' ? 'පාඩම සම්පූර්ණ කළා' : 'Lesson completed')
                                : (locale === 'si' ? 'ඉගෙනීම ආරම්භ කළා' : 'Learning in progress')}
                            </span>
                          </div>
                          <time dateTime={item.updatedAt}>
                            {new Date(item.updatedAt).toLocaleDateString(locale === 'si' ? 'si-LK' : 'en-GB', {
                              day: 'numeric', month: 'short',
                            })}
                          </time>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            </section>

            <section className="subjects-section">
              <div className="section-heading">
                <div>
                  <div className="eyebrow">YOUR SUBJECTS</div>
                  <h2>{t.subjectsTitle}</h2>
                </div>
                <button className="text-btn" onClick={() => changePage('subjects')}>
                  {t.viewAll}<ChevronRight size={15} />
                </button>
              </div>
              <div className="subject-grid">
                {subjects.map((s) => (
                  <SubjectCard
                    key={s.id}
                    subject={s}
                    locale={locale}
                    onClick={() => changePage('subjects')}
                  />
                ))}
              </div>
            </section>
          </>}

          {page === 'subjects' && <>
            <PageTitle
              eyebrow="LEARNING LIBRARY"
              title={t.subjects}
              desc={locale === 'si'
                ? 'විෂය කොටස් නිවැරදිව වෙන් කරමින් ඉගෙන ගන්න.'
                : 'Explore each learning area with a clear, separate structure.'}
            />
            <div className="syllabus-catalogue">
              <div className="section-heading">
                <div>
                  <div className="eyebrow">OFFICIAL CURRICULUM</div>
                  <h2>{locale === 'si' ? 'ශ්‍රේණිය අනුව විෂය නිර්දේශය' : 'Syllabus by Grade'}</h2>
                </div>
                <div className="grade-selector">
                  <button className={selectedGrade === 12 ? 'active' : ''} onClick={() => {
                    setSelectedGrade(12)
                    setExpandedEntryId(null)
                    setSelectedLesson(null)
                  }}>Grade 12</button>
                  <button className={selectedGrade === 13 ? 'active' : ''} onClick={() => {
                    setSelectedGrade(13)
                    setExpandedEntryId(null)
                    setSelectedLesson(null)
                  }}>Grade 13</button>
                </div>
              </div>

              {activeLesson && activeLessonEntry && (
                <article className="panel" style={{ marginBottom: 22, padding: 22 }}>
                  <div className="panel-heading">
                    <div>
                      <div className="eyebrow">
                        {locale === 'si' ? 'පාඩම' : 'LESSON'} · {activeLessonEntry.titleEn}
                      </div>
                      <h2>{locale === 'si' ? activeLesson.titleSi || activeLesson.titleEn : activeLesson.titleEn}</h2>
                    </div>
                    <button className="icon-btn" type="button" onClick={() => setSelectedLesson(null)}
                      aria-label={locale === 'si' ? 'වසන්න' : 'Close lesson'}>
                      <X size={18} />
                    </button>
                  </div>

                  {(activeLesson.descriptionSi || activeLesson.descriptionEn) && (
                    <p style={{ lineHeight: 1.8, whiteSpace: 'pre-wrap' }}>
                      {locale === 'si'
                        ? activeLesson.descriptionSi || activeLesson.descriptionEn
                        : activeLesson.descriptionEn || activeLesson.descriptionSi}
                    </p>
                  )}

                  {activeLesson.competencyCodes?.length ? (
                    <p className="small-note">
                      {locale === 'si' ? 'නිපුණතා: ' : 'Competencies: '}
                      {activeLesson.competencyCodes.join(', ')}
                    </p>
                  ) : null}

                  {activeLesson.resources.length > 0 && (
                    <div style={{ marginTop: 18 }}>
                      <h3>{locale === 'si' ? 'අධ්‍යයන සම්පත්' : 'Learning resources'}</h3>
                      <div className="syllabus-entry-list">
                        {activeLesson.resources.map((resource) => (
                          <div className="syllabus-entry" key={resource.id}>
                            <div className="syllabus-entry-main">
                              <strong>{resource.title}</strong>
                              <small>{resource.type.toUpperCase()} · {resource.language.toUpperCase()}</small>
                            </div>
                            {resource.url ? (
                              <a className="text-btn" href={resource.url} target="_blank" rel="noreferrer">
                                {locale === 'si' ? 'විවෘත කරන්න' : 'Open'} <ChevronRight size={15} />
                              </a>
                            ) : (
                              <span className="small-note">{locale === 'si' ? 'සබැඳියක් නැත' : 'No link added'}</span>
                            )}
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  <div className="syllabus-entry-actions" style={{ display: 'flex', flexWrap: 'wrap', gap: 10, marginTop: 20 }}>
                    <button className="text-btn" type="button" onClick={async () => {
                      if (!user) { setModal(true); return }
                      try {
                        if (activeLessonBookmark) {
                          await removeBookmark(user.uid, activeLessonBookmark.id)
                        } else {
                          await addBookmark(user.uid, {
                            lessonId: activeLesson.id,
                            subjectId: activeLessonEntry.subjectId,
                            unitId: activeLessonEntry.id,
                            titleSi: activeLesson.titleSi || activeLesson.titleEn,
                            titleEn: activeLesson.titleEn,
                          })
                        }
                      } catch (error: unknown) {
                        console.error('Lesson bookmark update failed:', error)
                      }
                    }}>
                      <Bookmark size={16} fill={activeLessonBookmark ? 'currentColor' : 'none'} />
                      {activeLessonBookmark
                        ? (locale === 'si' ? 'සුරැකීම ඉවත් කරන්න' : 'Remove bookmark')
                        : (locale === 'si' ? 'පාඩම සුරකින්න' : 'Bookmark lesson')}
                    </button>
                    <button className="primary-btn" type="button" onClick={async () => {
                      if (!user) { setModal(true); return }
                      try {
                        await updateLessonProgress(
                          user.uid,
                          activeLesson.id,
                          activeLessonEntry.subjectId,
                          activeLessonProgress?.status === 'completed' ? 'in-progress' : 'completed'
                        )
                      } catch (error: unknown) {
                        console.error('Lesson progress update failed:', error)
                      }
                    }}>
                      <Check size={16} />
                      {activeLessonProgress?.status === 'completed'
                        ? (locale === 'si' ? 'නැවත ඉගෙන ගන්න' : 'Reopen lesson')
                        : (locale === 'si' ? 'සම්පූර්ණ කළා' : 'Mark as completed')}
                    </button>
                  </div>
                </article>
              )}

              {subjects.map((subject) => {
                const entries = syllabusEntries.filter(
                  (entry) => entry.subjectId === subject.id && entry.grade === selectedGrade
                )

                return (
                  <section className="syllabus-subject" key={subject.id}>
                    <h3>{locale === 'si' ? subject.si : subject.en}</h3>
                    {entries.length === 0 ? (
                      <p className="small-note">{locale === 'si' ? 'මෙම ශ්‍රේණිය සඳහා අන්තර්ගතය තවම එක් කර නැත.' : 'No curriculum entries have been added for this grade yet.'}</p>
                    ) : (
                      <div className="syllabus-entry-list">
                        {entries.map((entry) => {
                          const expanded = expandedEntryId === entry.id
                          const completedInEntry = entry.lessons.filter((lesson) =>
                            progress.some((item) => item.lessonId === lesson.id && item.status === 'completed')
                          ).length

                          return (
                            <div className="panel" key={entry.id} style={{ padding: 16, marginBottom: 10 }}>
                              <div className="syllabus-entry" style={{ border: 0, padding: 0 }}>
                                <div className="syllabus-entry-main">
                                  <strong>
                                    {entry.kind === 'unit' && entry.number ? `Unit ${entry.number}: ` : ''}
                                    {locale === 'si' ? entry.titleSi || entry.titleEn : entry.titleEn}
                                  </strong>
                                  {entry.competencyCodes?.length ? (
                                    <small>{locale === 'si' ? 'නිපුණතා: ' : 'Competencies: '}{entry.competencyCodes.join(', ')}</small>
                                  ) : null}
                                  {entry.periods !== undefined && (
                                    <small>{entry.periods} {locale === 'si' ? 'කාලච්ඡේද' : 'periods'}</small>
                                  )}
                                  <small>
                                    {entry.lessons.length} {locale === 'si' ? 'පාඩම්' : 'lessons'}
                                    {entry.lessons.length > 0 ? ` · ${completedInEntry}/${entry.lessons.length} ${locale === 'si' ? 'සම්පූර්ණයි' : 'completed'}` : ''}
                                  </small>
                                </div>
                                <button className="text-btn" type="button"
                                  onClick={() => setExpandedEntryId(expanded ? null : entry.id)}>
                                  {expanded
                                    ? (locale === 'si' ? 'වසන්න' : 'Collapse')
                                    : (locale === 'si' ? 'පාඩම් බලන්න' : 'View lessons')}
                                  <ChevronDown size={16} style={{ transform: expanded ? 'rotate(180deg)' : 'none' }} />
                                </button>
                              </div>

                              {expanded && (
                                <div style={{ marginTop: 14 }}>
                                  {entry.lessons.length === 0 ? (
                                    <p className="small-note" style={{ margin: 0 }}>
                                      {locale === 'si'
                                        ? 'මෙම ඒකකයේ තනි පාඩම් තවම සකස් කර නැත. නිල resource book එකට ගැළපෙන පාඩම් එක් කළ පසු මෙහි දිස්වේ.'
                                        : 'Individual lessons have not been added to this unit yet. They will appear here once mapped to the official resource book.'}
                                    </p>
                                  ) : entry.lessons.map((lesson, index) => {
                                    const lessonStatus = progress.find((item) => item.lessonId === lesson.id)?.status
                                    return (
                                      <button key={lesson.id} type="button"
                                        onClick={() => setSelectedLesson({ entryId: entry.id, lessonId: lesson.id })}
                                        style={{ width: '100%', display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12, textAlign: 'left', padding: '13px 8px', border: 0, borderTop: '1px solid var(--border, rgba(128,128,128,.2))', background: 'transparent', color: 'inherit', cursor: 'pointer' }}>
                                        <span style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                                          <span className="planner-index">{String(index + 1).padStart(2, '0')}</span>
                                          <span>
                                            <strong style={{ display: 'block' }}>{locale === 'si' ? lesson.titleSi || lesson.titleEn : lesson.titleEn}</strong>
                                            {lesson.competencyCodes?.length ? <small>{lesson.competencyCodes.join(', ')}</small> : null}
                                          </span>
                                        </span>
                                        <span style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                                          {lessonStatus === 'completed' && <Check size={16} />}
                                          <ChevronRight size={17} />
                                        </span>
                                      </button>
                                    )
                                  })}
                                </div>
                              )}
                            </div>
                          )
                        })}
                      </div>
                    )}
                  </section>
                )
              })}
            </div>
            <div className="subject-grid subject-grid-page">
              {subjects
                .filter((s) => `${s.en} ${s.si}`.toLowerCase().includes(search.toLowerCase()))
                .map((s) => (
                  <SubjectCard
                    key={s.id}
                    subject={s}
                    locale={locale}
                    onClick={() => changePage('planner')}
                  />
                ))}
            </div>
            <div className="info-banner">
              <CircleHelp size={18} />
              <p>
                {locale === 'si'
                  ? 'සැබෑ පාඩම් ඒකක සහ නිවැරදි වර්ගීකරණය නිල resource books පරීක්ෂා කළ පසු එකතු කරනු ලැබේ.'
                  : 'Exact lesson units and curriculum categories will be added after reviewing your official resource books.'}
              </p>
            </div>
          </>}

          {page === 'planner' && <>
            <PageTitle eyebrow="2027 — 2029" title={t.planner} desc={t.roadmapSub} />
            <div className="panel full-roadmap">
              <div className="target-banner">
                <div className="target-symbol"><Target size={19} /></div>
                <div>
                  <strong>{t.target}</strong>
                  <span>{t.targetDate} · {t.beforeExam}</span>
                </div>
                <span className="target-status">2029</span>
              </div>
              {roadmap.map((item, i) => (
                <div className="planner-row" key={item.date}>
                  <div className="planner-index">0{i + 1}</div>
                  <div className="planner-info">
                    <span>{item.date}</span>
                    <strong>{locale === 'si' ? item.si : item.en}</strong>
                  </div>
                  <span className={`planner-pill ${item.state}`}>{item.tag}</span>
                </div>
              ))}
            </div>
            <div className="info-banner">
              <CalendarDays size={18} />
              <p>
                {locale === 'si'
                  ? 'මෙම සැලැස්ම විභාගයට මාස 6කට පෙර syllabus අවසන් කිරීමට සැලසුම් කර ඇත. Resource books ලැබුණු පසු මාසික සහ සතිපතා පාඩම් වෙන් කරමු.'
                  : 'This plan aims to finish the syllabus six months before the exam. We will build monthly and weekly lesson schedules after reviewing the resource books.'}
              </p>
            </div>
          </>}

          {page === 'practicals' && <>
            <PageTitle eyebrow="INTERACTIVE LEARNING" title={t.labsTitle} desc={t.labsSub} />
            <div className="lab-grid">
              <LabCard
                icon={<Zap />}
                title={t.physicsLab}
                desc={locale === 'si'
                  ? 'Optics, circuits, waves සහ mechanics සඳහා අන්තර්ක්‍රියාකාරී simulation.'
                  : 'Interactive simulations for optics, circuits, waves and mechanics.'}
                color="cyan"
              />
              <LabCard
                icon={<Atom />}
                title={t.chemistryLab}
                desc={locale === 'si'
                  ? 'Molecular structures, bonding සහ reaction visualisations.'
                  : 'Molecular structures, bonding and reaction visualisations.'}
                color="orange"
              />
            </div>
            <div className="info-banner">
              <Beaker size={18} />
              <p>
                {locale === 'si'
                  ? 'මෙම කොටස සඳහා 3D practicals ඉදිරියේදී Three.js භාවිතයෙන් ගොඩනගමු. දැන් පෙන්වන්නේ සැලසුම් කළ අංශ පමණි.'
                  : 'We will build the 3D practicals in this section using Three.js. These are planned activity areas, not working experiments yet.'}
              </p>
            </div>
          </>}

          {page === 'progress' && <>
            <PageTitle
              eyebrow="YOUR ANALYTICS"
              title={t.progress}
              desc={locale === 'si'
                ? 'ඔබේ ඉගෙනුම් ප්‍රගතිය එකම තැනකින් බලන්න.'
                : 'Track your learning activity in one place.'}
            />
            <div className="stats-grid">
              <StatCard icon={<Target />} label={t.overall} value="—" note={locale === 'si' ? 'පාඩම් නාමාවලිය සකස් වෙමින්' : 'Lesson catalogue pending'} color="violet" />
              <StatCard icon={<BookOpen />} label={t.completed} value={String(completedLessons)} note={locale === 'si' ? 'සම්පූර්ණ කළ පාඩම්' : 'Completed lessons'} color="blue" />
              <StatCard icon={<Bookmark />} label={t.bookmarks} value={String(bookmarks.length)} note={locale === 'si' ? 'සුරැකි අයිතම' : 'Saved items'} color="cyan" />
              <StatCard icon={<ClipboardList />} label={locale === 'si' ? 'ඉතිරි කාර්යයන්' : 'Pending tasks'} value={String(tasks.filter((task) => !task.done).length)} note={locale === 'si' ? 'සම්පූර්ණ නොකළ' : 'Not completed'} color="orange" />
            </div>
            <div className="panel progress-panel">
              <h2>{locale === 'si' ? 'විෂය අනුව සම්පූර්ණ කළ පාඩම්' : 'Completed lessons by subject'}</h2>
              {subjects.map((subject) => (
                <div className="progress-row" key={subject.id}>
                  <div>
                    <strong>{locale === 'si' ? subject.si : subject.en}</strong>
                    <span>{getCompletedForSubject(subject.id)}</span>
                  </div>
                  <div className="progress-track">
                    <i className={subject.color}
                      style={{ width: `${Math.min(getCompletedForSubject(subject.id) * 5, 100)}%` }} />
                  </div>
                </div>
              ))}
              <p className="small-note">
                {locale === 'si'
                  ? 'පාඩම් ප්‍රගතිය පාඩම් පිටුවලින් සලකුණු කළ පසු මෙහි යාවත්කාලීන වේ.'
                  : 'Progress updates here when lesson completion is recorded from lesson pages.'}
              </p>
            </div>
          </>}

          {page === 'bookmarks' && <>
            <PageTitle
              eyebrow="YOUR LIBRARY"
              title={t.bookmarks}
              desc={locale === 'si'
                ? 'ඔබ පසුව කියවීමට සුරැකි පාඩම් මෙහි පෙන්වනු ඇත.'
                : 'Lessons you save for later will appear here.'}
            />
            {bookmarks.length === 0 ? (
              <div className="empty-state">
                <div className="empty-icon"><Bookmark size={25} /></div>
                <h3>{locale === 'si' ? 'තවම සුරැකි පාඩම් නැත' : 'No saved lessons yet'}</h3>
                <p>
                  {locale === 'si'
                    ? 'පාඩමක් විවෘත කර Bookmark කළ විට එය මෙහි දිස්වේ.'
                    : 'Bookmark a lesson and it will appear here.'}
                </p>
                <button className="primary-btn" onClick={() => changePage('subjects')}>
                  {t.learn}<ChevronRight size={16} />
                </button>
              </div>
            ) : (
              <div className="panel">
                {bookmarks.map((item) => (
                  <div className="syllabus-entry" key={item.id}>
                    <div>
                      <strong>{locale === 'si' ? item.titleSi : item.titleEn}</strong>
                      <small>{item.subjectId}</small>
                    </div>
                    <button className="icon-btn" type="button"
                      aria-label={locale === 'si' ? 'සුරැකීම ඉවත් කරන්න' : 'Remove bookmark'}
                      onClick={() => {
                        if (!user) return
                        removeBookmark(user.uid, item.id).catch((error: Error) => {
                          console.error('Bookmark removal failed:', error)
                        })
                      }}>
                      <X size={16} />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </>}

          {page === 'settings' && <>
            <PageTitle
              eyebrow="PREFERENCES"
              title={t.settingsTitle}
              desc={locale === 'si'
                ? 'ඔබ කැමති ආකාරයට ALHUB සකස් කරගන්න.'
                : 'Adjust ALHUB to suit the way you learn.'}
            />
            <div className="panel settings-panel">
              <div className="setting-row">
                <div>
                  <strong>{t.language}</strong>
                  <p>{locale === 'si' ? 'Sinhala / English' : 'සිංහල / English'}</p>
                </div>
                <div className="segmented">
                  <button className={locale === 'si' ? 'selected' : ''} onClick={() => setLocale('si')}>සිංහල</button>
                  <button className={locale === 'en' ? 'selected' : ''} onClick={() => setLocale('en')}>English</button>
                </div>
              </div>
              <div className="setting-row">
                <div>
                  <strong>{t.appearance}</strong>
                  <p>{locale === 'si' ? 'Light සහ Dark theme අතර මාරු වන්න.' : 'Switch between light and dark themes.'}</p>
                </div>
                <button className="theme-choice" onClick={() => setDark(!dark)}>
                  {dark ? <Moon size={17} /> : <Sun size={17} />}
                  {dark ? t.dark : t.light}
                </button>
              </div>
              <div className="setting-row">
                <div>
                  <strong>{t.account}</strong>
                  <p>{studentName || t.demo}</p>
                </div>
                <button className="outline-btn" onClick={() => setModal(true)}>
                  <UserRound size={16} />{t.register}
                </button>
              </div>
            </div>
          </>}
        </div>

        <footer className="footer">
          <span>© 2026 ALHUB</span>
          <span>{locale === 'si' ? 'ඔබේ A/L ඉගෙනුම් ගමනට' : 'Built for your A/L learning journey'}</span>
        </footer>
      </main>

      {modal && (
        <div className="modal-backdrop" onClick={() => setModal(false)}>
          <div className="account-modal" onClick={(e) => e.stopPropagation()}>
            <button
              className="modal-close icon-btn"
              onClick={() => setModal(false)}
              aria-label={t.close}
            >
              <X size={18} />
            </button>

            <div className="modal-logo"><GraduationCap size={25} /></div>

            {profile ? (
              <>
                <h2>{t.account}</h2>

                <div className="account-details">
                  <div className="account-avatar">
                    {profile.photoURL
                      ? <img src={profile.photoURL} alt="Profile" />
                      : <UserRound size={28} />}
                  </div>

                  <h3>{profile.displayName}</h3>

                  <div className="account-detail-row"><Mail size={17} /><span>{profile.email}</span></div>
                  <div className="account-detail-row"><UserRound size={17} /><span>{user?.uid}</span></div>
                  <div className="account-detail-row"><ShieldCheck size={17} /><span>{profile.role}</span></div>

                  <div className="account-detail-row">
                    <CalendarDays size={17} />
                    <span>
                      {locale === 'si' ? 'ගිණුම සෑදූ දිනය: ' : 'Created: '}
                      {new Date(profile.createdAt).toLocaleDateString()}
                    </span>
                  </div>

                  <div className="account-detail-row">
                    <Clock3 size={17} />
                    <span>
                      {locale === 'si' ? 'අවසන් පිවිසීම: ' : 'Last sign-in: '}
                      {user?.metadata.lastSignInTime
                        ? new Date(user.metadata.lastSignInTime).toLocaleString()
                        : '—'}
                    </span>
                  </div>

                  <div className="account-detail-row">
                    <Check size={17} />
                    <span>
                      {user?.emailVerified
                        ? (locale === 'si' ? 'Email තහවුරු කර ඇත' : 'Email verified')
                        : (locale === 'si' ? 'Email තහවුරු කර නැත' : 'Email not verified')}
                    </span>
                  </div>

                  <div className="account-detail-row">
                    <Activity size={17} />
                    <span>
                      {locale === 'si' ? 'Login ක්‍රමය: ' : 'Provider: '}
                      {user?.providerData.map((p) => p.providerId).join(', ') || '—'}
                    </span>
                  </div>

                  {user?.providerData.some(
                    (provider) => provider.providerId === 'google.com'
                  ) &&
                    !user.providerData.some(
                      (provider) => provider.providerId === 'password'
                    ) && (
                      <div className="account-link-section">
                        <h3>
                          {locale === 'si'
                            ? 'Email සහ Password සම්බන්ධ කරන්න'
                            : 'Enable Email & Password'}
                        </h3>

                        <p>
                          {locale === 'si'
                            ? 'ඔබගේ Google ගිණුමට password එකක් එක් කරන්න. එකම UID එක භාවිතා වේ.'
                            : 'Add a password to your existing Google account. Both login methods will use the same UID.'}
                        </p>

                        <div className="account-detail-row">
                          <Mail size={17} />
                          <span>{user.email}</span>
                        </div>

                        <form onSubmit={handleLinkEmailPassword}>
                          <label>
                            {locale === 'si' ? 'නව මුරපදය' : 'New password'}
                            <input
                              type="password"
                              value={linkPassword}
                              onChange={(e) => setLinkPassword(e.target.value)}
                              minLength={6}
                              required
                              autoComplete="new-password"
                              placeholder="At least 6 characters"
                            />
                          </label>

                          {linkError && (
                            <p role="alert" style={{ color: '#ef6464' }}>
                              {linkError}
                            </p>
                          )}

                          {linkSuccess && (
                            <p style={{ color: '#22a06b' }}>
                              {locale === 'si'
                                ? 'Email සහ Password සාර්ථකව සම්බන්ධ කරන ලදී!'
                                : 'Email and password successfully linked!'}
                            </p>
                          )}

                          <button
                            type="submit"
                            className="primary-btn modal-submit"
                            disabled={linkBusy}
                          >
                            {linkBusy
                              ? 'Please wait...'
                              : locale === 'si'
                                ? 'Password සම්බන්ධ කරන්න'
                                : 'Link Email & Password'}
                          </button>
                        </form>
                      </div>
                    )}
                </div>

                <button className="primary-btn modal-submit" onClick={handleLogout}>
                  {locale === 'si' ? 'ඉවත් වන්න' : 'Sign out'}
                </button>
              </>
            ) : (
              <>
                <h2>{authMode === 'register' ? t.register : t.login}</h2>

                <p>
                  {locale === 'si'
                    ? 'ඔබේ ALHUB ශිෂ්‍ය ගිණුම භාවිතයෙන් ඇතුළු වන්න.'
                    : 'Access your ALHUB student account.'}
                </p>

                <button
                  type="button"
                  className="google-signin-btn"
                  onClick={handleGoogleAuthentication}
                  disabled={authBusy}
                >
                  <svg width="20" height="20" viewBox="0 0 48 48" aria-hidden="true">
                    <path fill="#4285F4" d="M43.6 24.5c0-1.4-.1-2.8-.4-4.1H24v7.8h11c-.5 2.5-1.9 4.6-4 6v5h6.5c3.8-3.5 6.1-8.6 6.1-14.7z" />
                    <path fill="#34A853" d="M24 44c5.5 0 10.1-1.8 13.5-4.8l-6.5-5c-1.8 1.2-4.1 2-7 2-5.3 0-9.8-3.6-11.4-8.4H5.9v5.1C9.3 39.5 16.1 44 24 44z" />
                    <path fill="#FBBC05" d="M12.6 27.8a12 12 0 0 1 0-7.6v-5.1H5.9a20 20 0 0 0 0 17.8l6.7-5.1z" />
                    <path fill="#EA4335" d="M24 11.8c3 0 5.7 1 7.8 3.1l5.8-5.8C34.1 5.8 29.5 4 24 4 16.1 4 9.3 8.5 5.9 15.1l6.7 5.1c1.6-4.8 6.1-8.4 11.4-8.4z" />
                  </svg>
                  {authBusy
                    ? (locale === 'si' ? 'කරුණාකර රැඳී සිටින්න...' : 'Please wait...')
                    : (locale === 'si' ? 'Google සමඟ ඉදිරියට යන්න' : 'Continue with Google')}
                </button>

                <div className="auth-divider">
                  <span>{locale === 'si' ? 'හෝ' : 'OR'}</span>
                </div>

                <div className="segmented">
                  <button
                    type="button"
                    className={authMode === 'login' ? 'selected' : ''}
                    onClick={() => {
                      setAuthMode('login')
                      setAuthError('')
                    }}
                  >
                    {t.login}
                  </button>
                  <button
                    type="button"
                    className={authMode === 'register' ? 'selected' : ''}
                    onClick={() => {
                      setAuthMode('register')
                      setAuthError('')
                    }}
                  >
                    {t.register}
                  </button>
                </div>

                <form onSubmit={handleAuthentication}>
                  {authMode === 'register' && (
                    <label>
                      {t.name}
                      <input
                        value={formName}
                        onChange={(e) => setFormName(e.target.value)}
                        required
                        autoComplete="name"
                        placeholder="Your name"
                      />
                    </label>
                  )}

                  <label>
                    {t.email}
                    <input
                      type="email"
                      value={formEmail}
                      onChange={(e) => setFormEmail(e.target.value)}
                      required
                      autoComplete="email"
                      placeholder="name@example.com"
                    />
                  </label>

                  <label>
                    {t.password}
                    <input
                      type="password"
                      value={formPassword}
                      onChange={(e) => setFormPassword(e.target.value)}
                      minLength={6}
                      required
                      autoComplete={authMode === 'register' ? 'new-password' : 'current-password'}
                      placeholder="At least 6 characters"
                    />
                  </label>

                  {authError && (
                    <p role="alert" style={{ color: '#ef6464' }}>
                      {authError}
                    </p>
                  )}

                  <button className="primary-btn modal-submit" type="submit" disabled={authBusy}>
                    {authBusy
                      ? (locale === 'si' ? 'කරුණාකර රැඳී සිටින්න...' : 'Please wait...')
                      : authMode === 'register'
                        ? (locale === 'si' ? 'ගිණුම සාදන්න' : 'Create account')
                        : (locale === 'si' ? 'ඇතුළු වන්න' : 'Sign in')}
                    {!authBusy && <ChevronRight size={16} />}
                  </button>
                </form>
              </>
            )}
          </div>
        </div>
      )}
    </div>
  )
}

function StatCard({
  icon,
  label,
  value,
  note,
  color,
}: {
  icon: React.ReactNode
  label: string
  value: string
  note: string
  color: string
}) {
  return (
    <div className="stat-card">
      <div className={`stat-icon ${color}`}>{icon}</div>
      <div className="stat-label">{label}</div>
      <div className="stat-value">{value}</div>
      <div className="stat-note">{note}</div>
    </div>
  )
}

function PageTitle({
  eyebrow,
  title,
  desc,
}: {
  eyebrow: string
  title: string
  desc: string
}) {
  return (
    <div className="page-title">
      <div className="eyebrow">{eyebrow}</div>
      <h1>{title}</h1>
      <p>{desc}</p>
    </div>
  )
}

function SubjectCard({
  subject,
  locale,
  onClick,
}: {
  subject: typeof subjects[number]
  locale: Locale
  onClick: () => void
}) {
  const Icon = subject.icon

  return (
    <button className="subject-card" onClick={onClick}>
      <div className={`subject-icon ${subject.color}`}>
        <Icon size={21} />
      </div>
      <div className="subject-card-title">
        {locale === 'si' ? subject.si : subject.en}
      </div>
      <p>{locale === 'si' ? subject.descSi : subject.descEn}</p>
      <div className="subject-card-bottom">
        <span>
          {locale === 'si' ? 'පාඩම් ගවේෂණය කරන්න' : 'Explore lessons'}
        </span>
        <ChevronRight size={17} />
      </div>
      <div className="subject-progress">
        <i className={subject.color} style={{ width: '0%' }} />
      </div>
    </button>
  )
}

function LabCard({
  icon,
  title,
  desc,
  color,
}: {
  icon: React.ReactNode
  title: string
  desc: string
  color: string
}) {
  return (
    <div className="lab-card">
      <div className={`lab-visual ${color}`}>
        <div className="lab-orbit orbit-one" />
        <div className="lab-orbit orbit-two" />
        <div className="lab-main-icon">{icon}</div>
        <span className="lab-chip">3D SIMULATION</span>
      </div>
      <div className="lab-card-content">
        <span className="coming-label"><span /> IN DEVELOPMENT</span>
        <h2>{title}</h2>
        <p>{desc}</p>
        <button className="outline-btn" disabled>
          <Play size={15} /> {copy.si.coming}
        </button>
      </div>
    </div>
  )
}

export default App
