/**
 * Centralized Personal & Site Configuration
 * -----------------------------------------
 * Update this single file to customize personal info, social links,
 * profile photo, resume path, contact email, and SEO metadata.
 */

export interface SocialLink {
  id: 'github' | 'linkedin' | 'email';
  label: string;
  url: string;
  handle: string;
}

export const siteConfig = {
  // Core Identity
  name: 'Arjun Mapari',
  displayLogo: 'ARJUN MAPARI',
  monogram: 'AM',
  title: 'Aspiring Software Developer | Generative AI Explorer',
  tagline: 'Turning Ideas Into Intelligent Real-World Solutions.',
  shortBio:
    'Computer Engineering student focused on building practical software, exploring Generative AI, and crafting reliable web and mobile applications.',
  location: 'Maharashtra, India',
  availabilityBadge: 'Computer Engineering Student · Open to Learning & Collaborations',

  // Profile Image (Replace with an imported asset or "/profile.jpg" in public/)
  // Example: put your headshot at public/profile.jpg and set profileImage: '/profile.jpg'
  profileImage: '/profile.jpg' as string,
  profileImageAlt: 'Portrait of Arjun Mapari, aspiring software developer',

  // Resume PDF (Replace public/resume/Arjun-Mapari-Resume.pdf with your finalized PDF)
  resumeUrl: '/resume/Arjun-Mapari-Resume.pdf',
  resumeFileName: 'Arjun-Mapari-Resume.pdf',

  // Contact Email (Leave empty until you add your real address — no fake email is shown)
  email: 'arjunmapari07@gmail.com' as string,

  // Contact Form Delivery Endpoint (optional client-side override, e.g. Formspree/Web3Forms)
  // Defaults to the Vercel serverless function at /api/contact
  contactEndpoint: (import.meta.env.VITE_CONTACT_ENDPOINT as string | undefined)?.trim() || '/api/contact',

  // Social & Profile Links
  githubUsername: 'arjunmapari',
  githubUrl: 'https://github.com/arjunmapari',
  linkedinUrl: 'https://www.linkedin.com/in/arjun-mapari-a0475b3b3/',

  // Rotating kinetic focus lines in Hero
  rotatingInterests: [
    'Generative AI & Multi-Agent Systems',
    'Modern Full-Stack Web Applications',
    'Automation & Practical Problem Solving',
    'Java, Python & TypeScript Engineering',
  ],

  // About Section Narrative & Pillars (factual, no invented experience)
  aboutParagraphs: [
    "I'm a Computer Engineering student from Maharashtra, India with a strong curiosity for how software systems, automation, and artificial intelligence come together to solve real-world problems.",
    'After completing my Diploma in Computer Engineering at MIT Polytechnic, Rotegaon, Vaijapur, Chhatrapati Sambhajinagar with 91.12%, I continue building hands-on projects across full-stack web apps, Java systems, Android concepts, and Generative AI workflows.',
    "My focus is on writing clean, understandable code, learning modern engineering tools deliberately, and exploring how Large Language Models and multi-agent architectures can turn complex tasks into intuitive everyday tools.",
  ],

  aboutPillars: [
    {
      title: 'Problem-Solving Mindset',
      description:
        'Breaking ambiguous real-world requirements into structured modules, clean data models, and maintainable logic.',
      icon: 'compass' as const,
    },
    {
      title: 'Generative AI & Agents',
      description:
        'Actively exploring Large Language Models, AI agents, and multi-agent coordination to automate meaningful workflows.',
      icon: 'sparkles' as const,
    },
    {
      title: 'Practical Software Craft',
      description:
        'Learning by shipping concrete projects—from healthcare dashboards to library systems and retail app workflows.',
      icon: 'layers' as const,
    },
    {
      title: 'Continuous Learning',
      description:
        'Committed to sharpening fundamentals across core programming, databases, cloud platforms, and modern frontend architecture.',
      icon: 'trending' as const,
    },
  ],

  // Navigation Links
  navLinks: [
    { id: 'home', label: 'Home', href: '#home' },
    { id: 'about', label: 'About', href: '#about' },
    { id: 'skills', label: 'Skills', href: '#skills' },
    { id: 'projects', label: 'Projects', href: '#projects' },
    { id: 'education', label: 'Education', href: '#education' },
    { id: 'achievements', label: 'Achievements', href: '#achievements' },
    { id: 'contact', label: 'Contact', href: '#contact' },
  ],
} as const;

export const footerHighlights = [
  { label: 'Diploma Percentage', value: '91.12%' },
  { label: 'Diploma Passing Year', value: '2026' },
  { label: 'Featured Projects', value: '04' },
  { label: 'Based In', value: 'Maharashtra, IN' },
] as const;
