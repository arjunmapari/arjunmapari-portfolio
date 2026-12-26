/**
 * Centralized Projects Catalog & Verified GitHub Metadata
 * -------------------------------------------------------
 * Grounded directly in https://github.com/arjunmapari repository READMEs,
 * package manifests, and language breakdowns.
 *
 * At runtime, useGitHubProjects() also fetches live GitHub API data to
 * refresh stars, topics, live URLs, and discover new public repositories.
 */

import aiMultiAgentImg from '@/assets/projects/ai-multi-agent.jpg';
import swasthsethuImg from '@/assets/projects/swasthsethu.jpg';
import libraryManagementImg from '@/assets/projects/library-management.jpg';
import clothingShopAppImg from '@/assets/projects/clothing-shop-app.jpg';
import localImageManagerImg from '@/assets/projects/local-image-manager.svg';
import msbtePortalImg from '@/assets/projects/msbte-portal.svg';
import freshmartImg from '@/assets/projects/freshmart.svg';
import libraryPlatformImg from '@/assets/projects/library-platform.svg';

export type ProjectCategory = 'all' | 'web' | 'android' | 'ai-ml' | 'backend';

export interface ProjectItem {
  id: string;
  repoName: string;
  title: string;
  category: Exclude<ProjectCategory, 'all'>;
  categoryLabel: string;
  shortDescription: string;
  longDescription: string;
  highlights: string[];
  techStack: string[];
  image: string;
  imageAlt: string;
  previewLabel: string;
  githubUrl: string;
  liveUrl?: string;
  featured: boolean;
  stars?: number;
  primaryLanguage?: string;
  topics?: string[];
  updatedAt?: string;
}

export const PRIORITY_FEATURED_ORDER = [
  'Swasthsethu',
  'LibraryManagementSystem',
  'Local-Image-Manager',
  'Msbte-portal',
  'freshmart',
] as const;

export const projectFilters: Array<{ id: ProjectCategory; label: string }> = [
  { id: 'all', label: 'All' },
  { id: 'web', label: 'Web Development' },
  { id: 'android', label: 'Android' },
  { id: 'ai-ml', label: 'AI/ML' },
  { id: 'backend', label: 'Backend' },
];

export const verifiedProjects: ProjectItem[] = [
  {
    id: 'swasthsethu',
    repoName: 'Swasthsethu',
    title: 'Swasthsethu',
    category: 'web',
    categoryLabel: 'Web Development',
    shortDescription:
      'Accessible digital healthcare and patient case-taking platform with multilingual questionnaires and role-based patient, doctor, and admin dashboards.',
    longDescription:
      'Swasthsethu simplifies patient registration, guided health interviews, and case management before doctor consultations. Built with role-based dashboards for patients, doctors, and administrators, multilingual support (English, Hindi, and Marathi), and persistent PostgreSQL storage hosted on Neon.',
    highlights: [
      'Patient registration with unique patient IDs and guided health interviews',
      'Dedicated Patient, Doctor, and Admin dashboards with search by patient or case ID',
      'Multilingual interface supporting English, Hindi, and Marathi',
      'Persistent PostgreSQL records via Neon and live deployment on Vercel',
    ],
    techStack: ['Next.js', 'React', 'TypeScript', 'PostgreSQL', 'Neon', 'Tailwind CSS', 'Framer Motion'],
    image: swasthsethuImg,
    imageAlt: 'Interface preview for Swasthsethu digital healthcare patient and doctor dashboards',
    previewLabel: 'Featured · Web App',
    githubUrl: 'https://github.com/arjunmapari/Swasthsethu',
    liveUrl: 'https://swasthsethu.vercel.app/',
    featured: true,
    primaryLanguage: 'TypeScript',
    updatedAt: '2026-10-23T13:57:32Z',
  },
  {
    id: 'library-management-system',
    repoName: 'LibraryManagementSystem',
    title: 'Library Management System',
    category: 'backend',
    categoryLabel: 'Backend',
    shortDescription:
      'Java Servlets, JDBC, and MySQL web-based library system for managing books, member records, issuing, returns, and late fines.',
    longDescription:
      'A web-based Library Management System engineered with Java Servlets, JDBC, Maven, and MySQL paired with an HTML, CSS, and JavaScript dashboard. Digitizes catalog management, student/member records, issue and return workflows, book availability tracking, and overdue fine calculation.',
    highlights: [
      'Java Servlets REST/backend layer connected via JDBC to MySQL',
      'Book catalog, availability tracking, and member record management',
      'Issue and return lifecycle with automated overdue fine calculation',
      'Dashboard statistics showing total, available, and issued books',
    ],
    techStack: ['Java', 'Servlets', 'JDBC', 'MySQL', 'Maven', 'JavaScript', 'HTML', 'CSS'],
    image: libraryManagementImg,
    imageAlt: 'Interface preview for Java Library Management System desktop catalog and return tracking',
    previewLabel: 'Featured · Java Backend',
    githubUrl: 'https://github.com/arjunmapari/LibraryManagementSystem',
    featured: true,
    primaryLanguage: 'Java',
    updatedAt: '2026-10-23T15:28:18Z',
  },
  {
    id: 'local-image-manager',
    repoName: 'Local-Image-Manager',
    title: 'Local Image Manager',
    category: 'android',
    categoryLabel: 'Android',
    shortDescription:
      'Local-first React Native Android application for wholesalers and retailers to capture, organize by wholesaler, and share product images.',
    longDescription:
      'Built for shopkeepers, wholesalers, and small businesses that need offline-ready product image management without cloud dependencies. Allows capturing product photos or picking from gallery, organizing galleries by wholesaler in local SQLite storage, and sharing directly with other apps.',
    highlights: [
      'Local-first Android image catalog backed by SQLite storage (no cloud required)',
      'Wholesaler directory to organize and browse product photos cleanly',
      'Camera capture, gallery picker, and document picker support',
      'Direct one-tap image sharing across external Android apps',
    ],
    techStack: ['React Native', 'TypeScript', 'Android', 'Kotlin', 'SQLite', 'React Navigation'],
    image: localImageManagerImg,
    imageAlt: 'Interface preview for Local Image Manager React Native Android wholesaler photo organizer',
    previewLabel: 'Featured · Android App',
    githubUrl: 'https://github.com/arjunmapari/Local-Image-Manager',
    featured: true,
    primaryLanguage: 'TypeScript',
    updatedAt: '2026-09-30T16:11:03Z',
  },
  {
    id: 'msbte-portal',
    repoName: 'Msbte-portal',
    title: 'MSBTE Study Portal',
    category: 'web',
    categoryLabel: 'Web Development',
    shortDescription:
      'Student resource web application for browsing and downloading MSBTE K-Scheme syllabi, model answer papers, and practical manual PDFs.',
    longDescription:
      'A multi-page study portal built with React, Vite, and Firebase Firestore to help diploma engineering students discover and download previous exam model answer papers, K-Scheme syllabus sheets, and practical manual PDFs organized by branch and semester.',
    highlights: [
      'Branch and semester filtering for model answer papers and K-Scheme syllabi',
      'Integrated PDF preview modal and downloadable practical manual archives',
      'Firebase Firestore-backed content management with dedicated admin pages',
      'Fast React + Vite architecture deployed live on Vercel',
    ],
    techStack: ['React', 'Vite', 'JavaScript', 'Firebase', 'Firestore', 'CSS', 'HTML'],
    image: msbtePortalImg,
    imageAlt: 'Interface preview for MSBTE Study Portal showing branch filters and downloadable PDF cards',
    previewLabel: 'Featured · Web Portal',
    githubUrl: 'https://github.com/arjunmapari/Msbte-portal',
    liveUrl: 'https://msbte-portal.vercel.app/',
    featured: true,
    primaryLanguage: 'JavaScript',
    updatedAt: '2026-09-18T15:13:30Z',
  },
  {
    id: 'freshmart',
    repoName: 'freshmart',
    title: 'Freshmart',
    category: 'web',
    categoryLabel: 'Web Development',
    shortDescription:
      'Grocery shopping web application for fresh fruits and vegetables featuring cart workflows, Firebase Authentication, Firestore, and Leaflet maps.',
    longDescription:
      'A responsive online grocery web storefront built with React, React Router, Firebase Authentication, and Cloud Firestore. Supports browsing fresh produce, managing shopping cart quantities, smooth Framer Motion transitions, toast notifications, and Leaflet map integration.',
    highlights: [
      'Produce catalog browsing with search and interactive shopping cart controls',
      'User registration and login powered by Firebase Authentication & Firestore',
      'Location and delivery map integration using Leaflet and React Leaflet',
      'Smooth UI transitions built with Framer Motion and deployed on Netlify',
    ],
    techStack: ['React', 'React Router', 'JavaScript', 'Firebase', 'Framer Motion', 'Leaflet', 'CSS'],
    image: freshmartImg,
    imageAlt: 'Interface preview for Freshmart grocery web app with produce cards, map, and cart summary',
    previewLabel: 'Featured · E-Commerce',
    githubUrl: 'https://github.com/arjunmapari/freshmart',
    liveUrl: 'https://enchanting-tulumba-488b8f.netlify.app/',
    featured: true,
    primaryLanguage: 'JavaScript',
    updatedAt: '2026-09-18T15:57:46Z',
  },
  {
    id: 'ai-multi-agent-personal-assistant',
    repoName: 'AI-Multi-Agent-Personal-Assistant',
    title: 'AI Multi-Agent Personal Assistant',
    category: 'ai-ml',
    categoryLabel: 'AI/ML',
    shortDescription:
      'Full-stack multi-agent AI assistant built with LangGraph, FastAPI, MongoDB, and React where seven specialized agents collaborate to automate tasks.',
    longDescription:
      'A stateful multi-agent orchestration system pairing a Python FastAPI backend and LangGraph StateGraph with a React + TypeScript interface. Coordinates Supervisor, Research, Analysis, Writing, Coding, Presentation, and Review agents with persistent MongoDB memory and TXT/PDF/DOCX/PPTX export.',
    highlights: [
      'Seven specialized agents orchestrated via LangGraph StateGraph',
      'Async Python FastAPI + Pydantic v2 backend with Motor MongoDB persistence',
      'Generates downloadable TXT, PDF, DOCX, and PowerPoint PPTX deliverables',
      'Containerized multi-service setup with Docker Compose and React frontend',
    ],
    techStack: ['Python', 'FastAPI', 'LangGraph', 'LangChain', 'MongoDB', 'React', 'TypeScript', 'Docker'],
    image: aiMultiAgentImg,
    imageAlt: 'Concept interface preview for AI Multi-Agent Personal Assistant orchestration hub',
    previewLabel: 'AI Multi-Agent System',
    githubUrl: 'https://github.com/arjunmapari/AI-Multi-Agent-Personal-Assistant',
    featured: false,
    primaryLanguage: 'Python',
    updatedAt: '2026-12-17T14:24:56Z',
  },
  {
    id: 'business-sale-manager',
    repoName: 'Business_sale_Manager',
    title: 'Business Sale Manager',
    category: 'android',
    categoryLabel: 'Android',
    shortDescription:
      'React Native mobile business manager for shop owners to track daily, monthly, and yearly sales, wholesalers, receipts, and payment records.',
    longDescription:
      'A mobile-first retail operations app built with React Native, TypeScript, and SQLite. Helps independent shop owners record sales analytics, maintain wholesaler profiles, attach receipts and documents, track payment and cheque records, and share transaction history.',
    highlights: [
      'Daily, monthly, and yearly sales analytics stored locally in SQLite',
      'Wholesaler ledger, purchase history, and payment/cheque tracking',
      'Document and receipt attachment with ZIP backup export',
      'WhatsApp-style purchase history and instant transaction sharing',
    ],
    techStack: ['React Native', 'TypeScript', 'Android', 'Kotlin', 'SQLite', 'React Native Paper'],
    image: clothingShopAppImg,
    imageAlt: 'Interface preview for Business Sale Manager React Native retail analytics and receipt app',
    previewLabel: 'Mobile Retail App',
    githubUrl: 'https://github.com/arjunmapari/Business_sale_Manager',
    featured: false,
    primaryLanguage: 'TypeScript',
    updatedAt: '2026-12-17T12:42:41Z',
  },
  {
    id: 'library-management-platform',
    repoName: 'library-management-platform',
    title: 'Library Management Platform',
    category: 'backend',
    categoryLabel: 'Backend',
    shortDescription:
      'Python Flask and PostgreSQL library platform featuring borrow/return rule enforcement, operational reports, Docker, Kubernetes, and Jenkins CI config.',
    longDescription:
      'An automated library web platform written with Flask 3, SQLAlchemy, and PostgreSQL, accompanied by Pytest test suites and Flake8 linting. Includes role-based borrowing limits (3 books for students, 14-day due windows) alongside Docker, Kubernetes manifests, and Jenkins pipeline configs.',
    highlights: [
      'Flask 3 + SQLAlchemy models and migrations backed by PostgreSQL',
      'Automated loan limit checks, 14-day due date tracking, and four summary reports',
      'Tested with Pytest and linted with Flake8',
      'Includes Dockerfile, Docker Compose, Kubernetes manifests, and Jenkinsfile',
    ],
    techStack: ['Python', 'Flask', 'PostgreSQL', 'SQLAlchemy', 'Docker', 'Kubernetes', 'Pytest'],
    image: libraryPlatformImg,
    imageAlt: 'Interface preview for Enterprise Library Management Platform Flask and Docker system',
    previewLabel: 'Flask + DevOps',
    githubUrl: 'https://github.com/arjunmapari/library-management-platform',
    featured: false,
    primaryLanguage: 'Python',
    updatedAt: '2026-12-23T15:05:20Z',
  },
];
