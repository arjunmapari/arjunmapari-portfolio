/**
 * Centralized Experience Data
 * ---------------------------
 * Kept intentionally empty by default (no invented work experience).
 * Real internships, freelance projects, or roles added via Admin Panel appear automatically.
 */

export type ExperienceType =
  | 'Internship'
  | 'Freelance'
  | 'Full-time'
  | 'Part-time'
  | 'Project Role'
  | 'Volunteer';

export interface ExperienceItem {
  id: string;
  role: string;
  organization: string;
  type: ExperienceType;
  location: string;
  startDate: string;
  endDate: string;
  current?: boolean;
  description: string;
  highlights: string[];
}

export const defaultExperienceEntries: ExperienceItem[] = [];
