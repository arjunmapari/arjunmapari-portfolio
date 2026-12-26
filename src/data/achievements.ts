/**
 * Centralized Achievements & Certifications Data
 * ----------------------------------------------
 * Strictly grounded in verified certificate/badge metadata and academic records.
 *
 * Status definitions (never mark a credential "verified" merely because a URL exists):
 * - 'verified' : Recipient, title, and/or issue details confirmed directly from credential source
 * - 'external' : Official credential link & artwork fetched, but dynamic details require visiting the portal
 * - 'pending'  : Editable placeholder or auth-walled item (e.g., LinkedIn Featured media) awaiting manual details
 */

export type AchievementCategory = 'aws' | 'certifications' | 'online-learning' | 'academic';

export type CredentialStatus = 'verified' | 'external' | 'pending';

export interface AchievementItem {
  id: string;
  category: AchievementCategory;
  categoryLabel: string;
  title: string;
  issuer: string;
  issueDate?: string;
  credentialId?: string;
  description: string;
  status: CredentialStatus;
  isPlaceholder: boolean;
  imageUrl?: string;
  imageAlt?: string;
  imageFit?: 'cover' | 'contain';
  certificateUrl?: string;
  verificationUrl?: string;
}

export const achievementCategoryMeta: Array<{
  id: AchievementCategory;
  label: string;
  summary: string;
}> = [
  {
    id: 'certifications',
    label: 'Technical Certifications',
    summary: 'Verified technical credentials across Gemini, AI agents, and cloud tooling.',
  },
  {
    id: 'online-learning',
    label: 'Online Learning Achievements',
    summary: 'Course completion certificates, AI literacy badges, and LinkedIn featured slots.',
  },
  {
    id: 'academic',
    label: 'Academic Achievements',
    summary: 'Verified academic milestones and institutional performance.',
  },
  {
    id: 'aws',
    label: 'AWS Learning Badges',
    summary: 'Reserved exclusively for verified AWS credentials and skill badges.',
  },
];

export const achievements: AchievementItem[] = [
  // ── Technical Certifications ────────────────────────────────────────────────
  {
    id: 'google-skills-adk-agent',
    category: 'certifications',
    categoryLabel: 'Technical Certification',
    title: 'Build Your First Agent with Agent Development Kit (ADK)',
    issuer: 'Google Skills',
    issueDate: 'Aug 27, 2026',
    description:
      'Skill badge awarded to Arjun Mapari for setting up a Google Agent Development Kit (ADK) environment and building, configuring, and running an AI agent with Python and YAML.',
    status: 'verified',
    isPlaceholder: false,
    imageUrl: 'https://cdn.qwiklabs.com/BkhO4P7tVlJiOZ7MNdKg7o%2BttHOcJHBBHz%2BqeGsR7N4%3D',
    imageAlt: 'Google Skills badge for Build Your First Agent with Agent Development Kit (ADK)',
    imageFit: 'contain',
    certificateUrl:
      'https://www.skills.google/public_profiles/70d242e1-47de-4553-985f-12d7a7bd4895/badges/27304158',
    verificationUrl:
      'https://www.skills.google/public_profiles/70d242e1-47de-4553-985f-12d7a7bd4895/badges/27304158',
  },
  {
    id: 'google-skills-gemini-enterprise',
    category: 'certifications',
    categoryLabel: 'Technical Certification',
    title: 'Create Your First Gemini Enterprise Application',
    issuer: 'Google Skills',
    issueDate: 'Aug 11, 2026',
    description:
      'Skill badge awarded to Arjun Mapari for connecting data sources into a Gemini Enterprise application with search, deep research agents, multi-agent ideation, and Gemini Notebook.',
    status: 'verified',
    isPlaceholder: false,
    imageUrl:
      'https://cdn.qwiklabs.com/o6ONE%2FmyPJMTbVrgKN5PXANjI%2B%2BNh7TFrGUBRvaBrss%3D',
    imageAlt: 'Google Skills badge for Create Your First Gemini Enterprise Application',
    imageFit: 'contain',
    certificateUrl:
      'https://www.skills.google/public_profiles/70d242e1-47de-4553-985f-12d7a7bd4895/badges/26595309',
    verificationUrl:
      'https://www.skills.google/public_profiles/70d242e1-47de-4553-985f-12d7a7bd4895/badges/26595309',
  },
  {
    id: 'google-accredible-gemini-notebook',
    category: 'certifications',
    categoryLabel: 'Technical Certification',
    title: 'Introduction to Gemini Notebook',
    issuer: 'Google for Education (Accredible)',
    issueDate: 'Oct 25, 2026',
    credentialId: '198226830',
    description:
      'Credential issued to Arjun Mapari demonstrating use of Gemini Notebook as a grounded research and synthesis assistant for summarizing complex documents into study guides.',
    status: 'verified',
    isPlaceholder: false,
    imageUrl: 'https://api.accredible.com/v1/frontend/credential_embed_image/198226830',
    imageAlt: 'Google for Education Accredible certificate for Introduction to Gemini Notebook',
    imageFit: 'contain',
    certificateUrl: 'https://edu.google.accredible.com/8afdef2b-b721-4f5e-9c89-7860a0800487',
    verificationUrl: 'https://edu.google.accredible.com/8afdef2b-b721-4f5e-9c89-7860a0800487',
  },

  // ── Online Learning Achievements ────────────────────────────────────────────
  {
    id: 'simplilearn-intro-llm',
    category: 'online-learning',
    categoryLabel: 'Online Learning',
    title: 'Introduction to Large Language Models',
    issuer: 'Simplilearn SkillUp',
    issueDate: 'Dec 20, 2026',
    credentialId: '11190032',
    description:
      'Certificate of completion awarded to Arjun Ashok Mapari for completing the Google Cloud-powered Introduction to Large Language Models course on Simplilearn SkillUp.',
    status: 'verified',
    isPlaceholder: false,
    imageUrl: 'https://certificates.simplicdn.net/share/11190032_11011559_1797782851287.png',
    imageAlt: 'Simplilearn SkillUp certificate for Introduction to Large Language Models',
    imageFit: 'cover',
    certificateUrl: 'https://certificates.simplicdn.net/share/11190032_11011559_1797782851287.png',
    verificationUrl:
      'https://www.simplilearn.com/skillup-certificate-landing?token=eyJjb3Vyc2VfaWQiOiIzODA4IiwiY2VydGlmaWNhdGVfdXJsIjoiaHR0cHM6XC9cL2NlcnRpZmljYXRlcy5zaW1wbGljZG4ubmV0XC9zaGFyZVwvMTExOTAwMzJfMTEwMTE1NTlfMTc5Nzc4Mjg1MTI4Ny5wbmciLCJ1c2VybmFtZSI6bnVsbH0%3D',
  },
  {
    id: 'google-edu-admin-console',
    category: 'online-learning',
    categoryLabel: 'Online Learning',
    title: 'Introduction to Google Admin Console',
    issuer: 'Google for Education',
    issueDate: 'Sep 26, 2026',
    credentialId: '481557216',
    description:
      'Course completion badge awarded to Arjun Mapari on Google for Education ExceedLMS for completing Introduction to Google Admin Console.',
    status: 'verified',
    isPlaceholder: false,
    imageUrl:
      'https://storage.googleapis.com/exceedlms-external-uploads-production/uploads/certifications/badges/133135/large/subcollection-badge-edu-introduction-to-google-admin-console.png',
    imageAlt: 'Google for Education badge for Introduction to Google Admin Console',
    imageFit: 'contain',
    certificateUrl: 'https://edu.exceedlms.com/student/award/4an89KJYe6o4CVHq9wkzRR6r',
    verificationUrl: 'https://edu.exceedlms.com/student/award/4an89KJYe6o4CVHq9wkzRR6r',
  },
  {
    id: 'claude-academy-ai-fluency',
    category: 'online-learning',
    categoryLabel: 'Online Learning',
    title: 'AI Fluency for Students',
    issuer: 'Claude Academy',
    description:
      'Completion badge link for AI Fluency for Students on Claude Academy. Recipient details and issue date are rendered dynamically on the verification portal.',
    status: 'external',
    isPlaceholder: false,
    imageUrl: 'https://academy.claude.com/og/badges/ai-fluency-for-students.png',
    imageAlt: 'Claude Academy completion badge preview for AI Fluency for Students',
    imageFit: 'cover',
    certificateUrl: 'https://academy.claude.com/verify/916a068bf172bd7021197e99384b0b7d',
    verificationUrl: 'https://academy.claude.com/verify/916a068bf172bd7021197e99384b0b7d',
  },

  // ── Academic Achievements ───────────────────────────────────────────────────
  {
    id: 'diploma-academic-score',
    category: 'academic',
    categoryLabel: 'Academic Achievement',
    title: 'Diploma in Computer Engineering — 91.12%',
    issuer: 'MIT Polytechnic, Rotegaon, Vaijapur, Chhatrapati Sambhajinagar',
    issueDate: '2026',
    description:
      'Completed the Diploma in Computer Engineering program with 91.12%, reflecting consistent focus on core computer science and software fundamentals.',
    status: 'verified',
    isPlaceholder: false,
  },

  // ── AWS Learning Badges (kept strictly for actual AWS credentials) ──────────
  {
    id: 'aws-badge-slot-1',
    category: 'aws',
    categoryLabel: 'AWS Learning Badge',
    title: 'AWS Learning Badges Reserved',
    issuer: 'Amazon Web Services (AWS)',
    description:
      'No AWS badges added yet. This category is kept strictly for actual AWS Skill Builder or Credly credentials—never populated with non-AWS certificates.',
    status: 'pending',
    isPlaceholder: true,
  },

  // ── Pending LinkedIn Featured Certificates (auth-walled HTTP 999) ───────────
  {
    id: 'linkedin-featured-1',
    category: 'online-learning',
    categoryLabel: 'Pending Identification',
    title: 'LinkedIn Featured Certificate #1',
    issuer: 'LinkedIn Featured Media',
    description:
      'LinkedIn restricts automated access to profile media overlays (HTTP 999). Open the LinkedIn link to review and fill in the exact title, provider, and date in src/data/achievements.ts.',
    status: 'pending',
    isPlaceholder: true,
    verificationUrl:
      'https://www.linkedin.com/in/arjun-mapari-a0475b3b3/overlay/1790699346998/single-media-viewer/?profileId=ACoAAGUGaOQBJNBEK9kNKyRF66Ke0I-PGfXWfrk',
  },
  {
    id: 'linkedin-featured-2',
    category: 'online-learning',
    categoryLabel: 'Pending Identification',
    title: 'LinkedIn Featured Certificate #2',
    issuer: 'LinkedIn Featured Media',
    description:
      'LinkedIn restricts automated access to profile media overlays (HTTP 999). Open the LinkedIn link to review and fill in the exact title, provider, and date in src/data/achievements.ts.',
    status: 'pending',
    isPlaceholder: true,
    verificationUrl:
      'https://www.linkedin.com/in/arjun-mapari-a0475b3b3/overlay/1787727654431/single-media-viewer/?profileId=ACoAAGUGaOQBJNBEK9kNKyRF66Ke0I-PGfXWfrk',
  },
  {
    id: 'linkedin-featured-3',
    category: 'online-learning',
    categoryLabel: 'Pending Identification',
    title: 'LinkedIn Featured Certificate #3',
    issuer: 'LinkedIn Featured Media',
    description:
      'LinkedIn restricts automated access to profile media overlays (HTTP 999). Open the LinkedIn link to review and fill in the exact title, provider, and date in src/data/achievements.ts.',
    status: 'pending',
    isPlaceholder: true,
    verificationUrl:
      'https://www.linkedin.com/in/arjun-mapari-a0475b3b3/overlay/1790697884153/single-media-viewer/?profileId=ACoAAGUGaOQBJNBEK9kNKyRF66Ke0I-PGfXWfrk',
  },
];
