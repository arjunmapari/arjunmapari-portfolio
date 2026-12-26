/**
 * Centralized Technical Skills Data
 * ---------------------------------
 * Deliberately omits invented proficiency percentages or ratings by default.
 * Proficiency levels can be added/updated per skill from the Admin Panel.
 */

export type SkillCategoryId = string;

export type SkillProficiency = 'Beginner' | 'Intermediate' | 'Advanced' | 'Expert';

export interface SkillItem {
  name: string;
  tag: string;
  proficiency?: SkillProficiency;
  levelPercent?: number;
}

export interface SkillCategory {
  id: SkillCategoryId;
  index: string;
  title: string;
  subtitle: string;
  accent: 'indigo' | 'cyan' | 'violet' | 'blue' | 'gradient';
  skills: SkillItem[];
}

export const skillCategories: SkillCategory[] = [
  {
    id: 'programming',
    index: '01',
    title: 'Programming',
    subtitle: 'Core languages for software logic, OOP, scripting, and typed application architecture.',
    accent: 'indigo',
    skills: [
      { name: 'Python', tag: 'AI & Scripting' },
      { name: 'Java', tag: 'OOP & Desktop' },
      { name: 'JavaScript', tag: 'Web Runtime' },
      { name: 'TypeScript', tag: 'Type Safety' },
    ],
  },
  {
    id: 'frontend',
    index: '02',
    title: 'Frontend',
    subtitle: 'Building responsive, accessible, component-driven web interfaces with clean motion.',
    accent: 'cyan',
    skills: [
      { name: 'HTML', tag: 'Semantic Markup' },
      { name: 'CSS', tag: 'Layouts & Tokens' },
      { name: 'React.js', tag: 'UI Architecture' },
      { name: 'Tailwind CSS', tag: 'Design Systems' },
    ],
  },
  {
    id: 'database',
    index: '03',
    title: 'Database',
    subtitle: 'Relational and document storage technologies for structured and real-time data.',
    accent: 'violet',
    skills: [
      { name: 'MySQL', tag: 'Relational SQL' },
      { name: 'MongoDB', tag: 'Document NoSQL' },
      { name: 'Firebase', tag: 'BaaS & Sync' },
      { name: 'Neon PostgreSQL', tag: 'Serverless SQL' },
    ],
  },
  {
    id: 'tools',
    index: '04',
    title: 'Tools & Platforms',
    subtitle: 'Version control, operating environments, containerization, and cloud foundations.',
    accent: 'blue',
    skills: [
      { name: 'Git', tag: 'Version Control' },
      { name: 'GitHub', tag: 'Collaboration' },
      { name: 'Linux', tag: 'OS & CLI' },
      { name: 'Docker', tag: 'Containers' },
      { name: 'AWS', tag: 'Cloud Platform' },
    ],
  },
  {
    id: 'ai',
    index: '05',
    title: 'AI & Emerging Technologies',
    subtitle: 'Exploring intelligent automation, language model workflows, and agentic systems.',
    accent: 'gradient',
    skills: [
      { name: 'Generative AI', tag: 'Core Focus' },
      { name: 'Large Language Models', tag: 'LLM Workflows' },
      { name: 'AI Agents', tag: 'Tool Use & Tasks' },
      { name: 'Multi-Agent Systems', tag: 'Orchestration' },
    ],
  },
];
