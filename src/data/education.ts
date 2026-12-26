/**
 * Centralized Education Timeline Data
 * -----------------------------------
 * Contains confirmed Diploma details plus a clearly marked editable entry
 * for ongoing B.Tech / B.E. education with zero invented dates or CGPA.
 */

export interface EducationEntry {
  id: string;
  degree: string;
  field: string;
  institution: string;
  location: string;
  status: 'Completed' | 'Currently Pursuing';
  passingYear: string;
  scoreLabel?: string;
  scoreValue?: string;
  isEditablePlaceholder?: boolean;
  highlights: string[];
}

export const educationEntries: EducationEntry[] = [
  {
    id: 'btech-be-current',
    degree: 'B.Tech / B.E. (Editable Entry)',
    field: 'Computer Engineering / Related Branch',
    institution: '[Add College / University Name in src/data/education.ts]',
    location: 'Maharashtra, India',
    status: 'Currently Pursuing',
    passingYear: '[Add Expected Year]',
    scoreLabel: 'CGPA / Percentage',
    scoreValue: '[Update When Available]',
    isEditablePlaceholder: true,
    highlights: [
      'Editable slot reserved for ongoing undergraduate degree details.',
      'Update institution name, specialization, expected passing year, and coursework in src/data/education.ts.',
    ],
  },
  {
    id: 'diploma-computer-engineering',
    degree: 'Diploma in Computer Engineering',
    field: 'Computer Engineering',
    institution: 'MIT Polytechnic, Rotegaon, Vaijapur',
    location: 'Chhatrapati Sambhajinagar, Maharashtra',
    status: 'Completed',
    passingYear: '2026',
    scoreLabel: 'Percentage',
    scoreValue: '91.12%',
    isEditablePlaceholder: false,
    highlights: [
      'Built core foundations across programming, data structures, databases, operating systems, and software engineering.',
      'Applied coursework concepts through practical software development projects including healthcare, library management, and retail workflow concepts.',
    ],
  },
];
