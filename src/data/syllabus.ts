export type SyllabusGrade = 12 | 13
export type SyllabusSubjectId =
  | 'pure-maths'
  | 'applied-maths'
  | 'physics'
  | 'chemistry'

export type SyllabusEntryKind = 'unit' | 'topic'

export interface SyllabusLesson {
  id: string
  titleEn: string
  titleSi?: string
  competencyCodes?: string[]
  descriptionEn?: string
  descriptionSi?: string
  resources: SyllabusResource[]
}

export interface SyllabusResource {
  id: string
  title: string
  type: 'pdf' | 'video' | 'simulation' | 'link' | 'document'
  url?: string
  fileName?: string
  language: 'si' | 'en' | 'ta' | 'multi'
}

export interface SyllabusEntry {
  id: string
  subjectId: SyllabusSubjectId
  grade: SyllabusGrade
  kind: SyllabusEntryKind
  number?: number
  titleEn: string
  titleSi?: string
  periods?: number
  competencyCodes?: string[]
  term?: 1 | 2 | 3
  lessons: SyllabusLesson[]
  resources: SyllabusResource[]
  source: {
    publisher: 'National Institute of Education'
    syllabusYear: 2017
    document: string
    note?: string
  }
}

function scienceEntry(
  subjectId: 'physics' | 'chemistry',
  grade: SyllabusGrade,
  number: number,
  titleEn: string,
  titleSi: string,
  periods: number,
  document: string,
): SyllabusEntry {
  return {
    id: `${subjectId}-unit-${String(number).padStart(2, '0')}`,
    subjectId,
    grade,
    kind: 'unit',
    number,
    titleEn,
    titleSi,
    periods,
    lessons: [],
    resources: [],
    source: {
      publisher: 'National Institute of Education',
      syllabusYear: 2017,
      document,
    },
  }
}

function mathsTopic(
  subjectId: 'pure-maths' | 'applied-maths',
  grade: SyllabusGrade,
  id: string,
  titleEn: string,
  competencyCodes: string[],
  term: 1 | 2 | 3,
): SyllabusEntry {
  return {
    id: `${subjectId}-${id}`,
    subjectId,
    grade,
    kind: 'topic',
    titleEn,
    competencyCodes,
    term,
    lessons: [],
    resources: [],
    source: {
      publisher: 'National Institute of Education',
      syllabusYear: 2017,
      document: 'Combined Mathematics Syllabus (Grade 12 and 13), effective from 2017',
      note:
        subjectId === 'pure-maths'
          ? 'Mapped to Combined Mathematics I in the official syllabus.'
          : 'Mapped to Combined Mathematics II in the official syllabus.',
    },
  }
}

/**
 * Initial curriculum map based on the NIE 2017 syllabi.
 *
 * Important:
 * - Physics and Chemistry have numbered official syllabus units.
 * - The official mathematics syllabus is one Combined Mathematics syllabus,
 *   divided into Combined Mathematics I and II. ALHUB displays these as
 *   Pure Mathematics and Applied Mathematics, but keeps the official topic
 *   names and competency codes.
 * - Lessons and resources are intentionally empty until they are authored
 *   and matched to the relevant NIE resource-book pages.
 */
export const syllabusEntries: SyllabusEntry[] = [
  // PHYSICS — Grade 12 (NIE competency levels 1.1–4.9)
  scienceEntry('physics', 12, 1, 'Measurement', 'මිනුම්', 30, 'Physics Syllabus (Grades 12–13), 2017'),
  scienceEntry('physics', 12, 2, 'Mechanics', 'යාන්ත්‍ර විද්‍යාව', 110, 'Physics Syllabus (Grades 12–13), 2017'),
  scienceEntry('physics', 12, 3, 'Oscillations and Waves', 'දෝලන හා තරංග', 100, 'Physics Syllabus (Grades 12–13), 2017'),
  scienceEntry('physics', 12, 4, 'Thermal Physics', 'තාප භෞතික විද්‍යාව', 60, 'Physics Syllabus (Grades 12–13), 2017'),

  // PHYSICS — Grade 13 (NIE competency levels 5.1–11.6)
  scienceEntry('physics', 13, 5, 'Gravitational Field', 'ගුරුත්වාකර්ෂණ ක්ෂේත්‍රය', 20, 'Physics Syllabus (Grades 12–13), 2017'),
  scienceEntry('physics', 13, 6, 'Electrostatic Field', 'විද්‍යුත්ස්ථිතික ක්ෂේත්‍රය', 60, 'Physics Syllabus (Grades 12–13), 2017'),
  scienceEntry('physics', 13, 7, 'Magnetic Field', 'චුම්බක ක්ෂේත්‍රය', 40, 'Physics Syllabus (Grades 12–13), 2017'),
  scienceEntry('physics', 13, 8, 'Current Electricity', 'විද්‍යුත් ධාරාව', 70, 'Physics Syllabus (Grades 12–13), 2017'),
  scienceEntry('physics', 13, 9, 'Electronics', 'ඉලෙක්ට්‍රොනික විද්‍යාව', 40, 'Physics Syllabus (Grades 12–13), 2017'),
  scienceEntry('physics', 13, 10, 'Mechanical Properties of Matter', 'පදාර්ථයේ යාන්ත්‍රික ගුණ', 40, 'Physics Syllabus (Grades 12–13), 2017'),
  scienceEntry('physics', 13, 11, 'Matter and Radiation', 'පදාර්ථය හා විකිරණ', 30, 'Physics Syllabus (Grades 12–13), 2017'),

  // CHEMISTRY — Grade 12 (NIE competency levels 1.1–10.3)
  scienceEntry('chemistry', 12, 1, 'Atomic Structure', 'පරමාණුක ව්‍යුහය', 33, 'Chemistry Syllabus (Grades 12–13), 2017'),
  scienceEntry('chemistry', 12, 2, 'Structure and Bonding', 'ව්‍යුහය හා බන්ධන', 35, 'Chemistry Syllabus (Grades 12–13), 2017'),
  scienceEntry('chemistry', 12, 3, 'Chemical Calculations', 'රසායනික ගණනය කිරීම්', 37, 'Chemistry Syllabus (Grades 12–13), 2017'),
  scienceEntry('chemistry', 12, 4, 'Gaseous State of Matter', 'පදාර්ථයේ වායුමය අවස්ථාව', 32, 'Chemistry Syllabus (Grades 12–13), 2017'),
  scienceEntry('chemistry', 12, 5, 'Energetics', 'ශක්ති විද්‍යාව', 37, 'Chemistry Syllabus (Grades 12–13), 2017'),
  scienceEntry('chemistry', 12, 6, 'Chemistry of s, p and d Block Elements', 's, p හා d ගොනුවල මූලද්‍රව්‍යවල රසායනය', 65, 'Chemistry Syllabus (Grades 12–13), 2017'),
  scienceEntry('chemistry', 12, 7, 'Basic Concepts of Organic Chemistry', 'කාබනික රසායනයේ මූලික සංකල්ප', 18, 'Chemistry Syllabus (Grades 12–13), 2017'),
  scienceEntry('chemistry', 12, 8, 'Hydrocarbons and Halohydrocarbons', 'හයිඩ්‍රොකාබන හා හැලෝහයිඩ්‍රොකාබන', 46, 'Chemistry Syllabus (Grades 12–13), 2017'),
  scienceEntry('chemistry', 12, 9, 'Oxygen-Containing Organic Compounds', 'ඔක්සිජන් අඩංගු කාබනික සංයෝග', 45, 'Chemistry Syllabus (Grades 12–13), 2017'),
  scienceEntry('chemistry', 12, 10, 'Nitrogen-Containing Organic Compounds', 'නයිට්‍රජන් අඩංගු කාබනික සංයෝග', 13, 'Chemistry Syllabus (Grades 12–13), 2017'),

  // CHEMISTRY — Grade 13 (NIE competency levels 11.1–14.8)
  scienceEntry('chemistry', 13, 11, 'Chemical Kinetics', 'රසායනික ප්‍රවේග විද්‍යාව', 44, 'Chemistry Syllabus (Grades 12–13), 2017'),
  scienceEntry('chemistry', 13, 12, 'Equilibrium', 'සමතුලිතතාව', 88, 'Chemistry Syllabus (Grades 12–13), 2017'),
  scienceEntry('chemistry', 13, 13, 'Electrochemistry', 'විද්‍යුත් රසායනය', 40, 'Chemistry Syllabus (Grades 12–13), 2017'),
  scienceEntry('chemistry', 13, 14, 'Industrial Chemistry and Environmental Pollution', 'කාර්මික රසායනය හා පාරිසරික දූෂණය', 67, 'Chemistry Syllabus (Grades 12–13), 2017'),

  // PURE MATHEMATICS — Combined Mathematics I, Grade 12
  mathsTopic('pure-maths', 12, 'real-numbers', 'Real Numbers', ['1.1', '1.2'], 1),
  mathsTopic('pure-maths', 12, 'functions', 'Functions', ['2.1', '2.2'], 1),
  mathsTopic('pure-maths', 12, 'angular-measurements', 'Angular Measurements', ['8.1', '8.2'], 1),
  mathsTopic('pure-maths', 12, 'cartesian-system-straight-line', 'Rectangular Cartesian System and Straight Line', ['17.1', '17.2'], 1),
  mathsTopic('pure-maths', 12, 'circular-functions', 'Circular Functions', ['9.1', '9.2', '9.3', '9.4', '9.5'], 1),
  mathsTopic('pure-maths', 12, 'sine-cosine-rule', 'Sine Rule and Cosine Rule', ['11.1', '11.2'], 1),
  mathsTopic('pure-maths', 12, 'polynomials', 'Polynomials', ['4.1', '4.2', '4.3'], 1),
  mathsTopic('pure-maths', 12, 'trigonometric-identities', 'Trigonometric Identities', ['10.1', '10.2', '10.3', '10.4'], 1),
  mathsTopic('pure-maths', 12, 'rational-functions', 'Rational Functions', ['5.1'], 1),
  mathsTopic('pure-maths', 12, 'indices-logarithms', 'Index Laws and Logarithmic Laws', ['6.1'], 1),
  mathsTopic('pure-maths', 12, 'inequalities', 'Inequalities', ['7.1', '7.2', '7.3'], 1),
  mathsTopic('pure-maths', 12, 'quadratic-functions-equations', 'Quadratic Functions and Quadratic Equations', ['3.1', '3.2'], 2),
  mathsTopic('pure-maths', 12, 'inverse-trigonometric-functions', 'Inverse Trigonometric Functions', ['12.1', '12.2', '12.3'], 2),
  mathsTopic('pure-maths', 12, 'limits', 'Limits', ['13.1', '13.2', '13.3', '13.4', '13.5', '13.6', '13.7', '13.8'], 2),
  mathsTopic('pure-maths', 12, 'derivatives', 'Derivatives', ['14.1', '14.2', '14.3', '14.4', '14.5', '14.6', '14.7', '14.8'], 3),
  mathsTopic('pure-maths', 12, 'applications-of-derivatives', 'Applications of Derivatives', ['15.1', '15.2', '15.3', '15.4'], 3),

  // APPLIED MATHEMATICS — Combined Mathematics II, Grade 12
  mathsTopic('applied-maths', 12, 'vectors', 'Vectors', ['1.1', '1.2', '1.3', '1.4'], 1),
  mathsTopic('applied-maths', 12, 'coplanar-forces-at-a-point', 'Systems of Coplanar Forces Acting at a Point', ['2.1', '2.2', '2.3'], 1),
  mathsTopic('applied-maths', 12, 'coplanar-forces-rigid-body', 'Coplanar Forces Acting on a Rigid Body', ['2.4', '2.5', '2.6', '2.7'], 2),
  mathsTopic('applied-maths', 12, 'motion-straight-line', 'Motion in a Straight Line', ['3.1', '3.2', '3.3'], 2),
  mathsTopic('applied-maths', 12, 'projectiles', 'Projectiles', ['3.7'], 3),
  mathsTopic('applied-maths', 12, 'equilibrium-three-forces', 'Equilibrium of Three Coplanar Forces', ['2.8'], 3),
  mathsTopic('applied-maths', 12, 'friction', 'Friction', ['2.9'], 3),
  mathsTopic('applied-maths', 12, 'relative-motion', 'Relative Motion', ['3.4', '3.5', '3.6'], 3),
  mathsTopic('applied-maths', 12, 'newtons-laws', 'Newton’s Laws of Motion', ['3.8'], 3),

  // PURE MATHEMATICS — Combined Mathematics I, Grade 13
  mathsTopic('pure-maths', 13, 'straight-line', 'Straight Line', ['16.1', '16.2', '16.3', '16.4', '16.5', '16.6', '16.7', '16.8', '16.9', '18.1', '18.2', '18.3', '18.4', '18.5'], 1),
  mathsTopic('pure-maths', 13, 'integration', 'Integration', [], 1),
  mathsTopic('pure-maths', 13, 'circle', 'Circle', ['26.1', '27.1', '27.2', '27.3', '27.4', '27.5'], 2),
  mathsTopic('pure-maths', 13, 'permutations-combinations', 'Permutations and Combinations', ['24.1', '24.2', '24.3', '24.5'], 2),
  mathsTopic('pure-maths', 13, 'mathematical-induction', 'Principle of Mathematical Induction', ['19.1'], 2),
  mathsTopic('pure-maths', 13, 'series', 'Series', ['20.1', '20.2', '21.1', '21.2'], 2),
  mathsTopic('pure-maths', 13, 'binomial-expansion', 'Binomial Expansion', ['22.1', '22.2', '22.3'], 3),
  mathsTopic('pure-maths', 13, 'complex-numbers', 'Complex Numbers', ['23.1', '23.2', '23.3', '23.4', '23.5', '23.6'], 3),
  mathsTopic('pure-maths', 13, 'matrices', 'Matrices', ['25.1', '25.2', '25.3', '25.4'], 3),

  // APPLIED MATHEMATICS — Combined Mathematics II, Grade 13
  mathsTopic('applied-maths', 13, 'jointed-rods', 'Jointed Rods', ['2.10'], 1),
  mathsTopic('applied-maths', 13, 'frameworks', 'Frameworks', ['2.11'], 1),
  mathsTopic('applied-maths', 13, 'impulse-collision', 'Impulse and Collision', ['3.11', '3.12', '3.13'], 1),
  mathsTopic('applied-maths', 13, 'work-power-energy', 'Work, Power and Energy', ['3.9', '3.10'], 1),
  mathsTopic('applied-maths', 13, 'circular-motion', 'Circular Motion', ['3.14', '3.15', '3.16'], 1),
  mathsTopic('applied-maths', 13, 'probability', 'Probability', ['4.1', '4.2', '4.3', '4.4', '4.5'], 2),
  mathsTopic('applied-maths', 13, 'simple-harmonic-motion', 'Simple Harmonic Motion', ['3.17', '3.18', '3.19'], 2),
  mathsTopic('applied-maths', 13, 'centre-of-mass', 'Centre of Mass', ['2.12', '2.13', '2.14', '2.15', '2.16', '2.17'], 2),
  mathsTopic('applied-maths', 13, 'statistics', 'Statistics', ['5.1', '5.2', '5.3', '5.4', '5.5', '5.6', '5.7', '5.8', '5.9'], 3),
]
