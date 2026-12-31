
import type { Subject } from '../types/database'

export const subjects: Subject[] = [
  {
    id: 'pure-maths',
    titleSi: 'ශුද්ධ ගණිතය',
    titleEn: 'Pure Mathematics',
    descriptionSi: 'ශුද්ධ ගණිතයේ මූලධර්ම, සංකල්ප සහ ගැටලු විසඳීම අධ්‍යයනය කරන්න.',
    descriptionEn: 'Study mathematical principles, concepts and problem-solving techniques.',
    order: 1,
    published: true,
  },
  {
    id: 'applied-maths',
    titleSi: 'ව්‍යවහාරික ගණිතය',
    titleEn: 'Applied Mathematics',
    descriptionSi: 'ගණිතමය සංකල්ප සැබෑ ලෝකයේ ගැටලු සඳහා යොදාගන්නා ආකාරය අධ්‍යයනය කරන්න.',
    descriptionEn: 'Explore mathematical methods used to solve practical problems.',
    order: 2,
    published: true,
  },
  {
    id: 'physics',
    titleSi: 'භෞතික විද්‍යාව',
    titleEn: 'Physics',
    descriptionSi: 'ස්වභාවික ලෝකයේ නියමයන්, ශක්තිය සහ පදාර්ථය අධ්‍යයනය කරන්න.',
    descriptionEn: 'Explore the laws of nature, matter, energy and their interactions.',
    order: 3,
    published: true,
  },
  {
    id: 'chemistry',
    titleSi: 'රසායන විද්‍යාව',
    titleEn: 'Chemistry',
    descriptionSi: 'පදාර්ථයේ සංයුතිය, ව්‍යුහය, ගුණ සහ වෙනස්වීම් අධ්‍යයනය කරන්න.',
    descriptionEn: 'Study the composition, structure, properties and transformations of matter.',
    order: 4,
    published: true,
  },
]
