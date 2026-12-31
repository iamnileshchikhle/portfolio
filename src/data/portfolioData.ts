import portraitImage from '../assets/images/nilesh_profile.png';
import studioImage from '../assets/images/hero_studio_desk_1795158927015.jpg';
import resumeIqCoverImage from '../assets/images/cover_interface_craft_1795158945160.jpg';
import muleSoftCoverImage from '../assets/images/cover_distributed_network_1795158927120.jpg';
import systemsArchitectureCoverImage from '../assets/images/cover_systems_architecture_1795158926386.jpg';
import profileViewerCoverImage from '../assets/images/project_profile_viewer.png';
import taskAppCoverImage from '../assets/images/cover_task_management.svg';
import { GITHUB_REPOSITORIES, GITHUB_USERNAME } from './githubConfig';

export interface PortfolioMetric {
  value: string;
  label: string;
  context: string;
}

export interface ExperienceItem {
  id: string;
  role: string;
  company: string;
  location: string;
  period: string;
  summary: string;
  highlights: string[];
  stack: string[];
}

export interface CredentialItem {
  id: string;
  kind: 'Education' | 'Course' | 'Recognition';
  title: string;
  issuer: string;
  period: string;
  highlight: string;
  details: string;
}

export interface SkillGroup {
  category: string;
  items: string[];
}

export interface FeaturedProject {
  id: string;
  title: string;
  tagline: string;
  category: 'Full-Stack' | 'Frontend' | 'Backend' | 'Enterprise';
  year: string;
  description: string;
  architectureHighlights: string[];
  stack: string[];
  coverImage: string;
  githubRepo?: string;
  githubUrl?: string;
  liveUrl?: string;
  featured?: boolean;
}

export interface GitHubRepoSummary {
  id: number;
  name: string;
  full_name: string;
  description: string | null;
  html_url: string;
  homepage: string | null;
  language: string | null;
  stargazers_count: number;
  forks_count: number;
  open_issues_count: number;
  updated_at: string;
  pushed_at: string;
  default_branch: string;
  private: boolean;
  topics: string[];
}

export const PROFILE = {
  name: 'Nilesh Chikhle',
  githubUsername: GITHUB_USERNAME,
  role: 'Senior Software Engineer | Backend-Focused Full Stack Development',
  availability: 'Immediate Joiner · Open to New Opportunities',
  headline: 'Architecting and modernizing enterprise BFSI and CRM platforms.',
  bio: 'Senior Software Engineer with 5 years of experience, hands-on in PHP 8+ and React.js, building BFSI and CRM platforms with SuiteCRM and Symfony. Engineered a database abstraction layer that added Oracle and SQL Server support to a MySQL-only product. Cut SQL reporting latency by about 40%, built Redis caching and queue workers, and led a team of 4 developers.',
  aboutExtended:
    'At SimpleWorks Solutions Pvt. Ltd. (Nov 2021 – Oct 2026), I grew from Software Developer to Senior Software Engineer, led a 4-developer team, delivered 5 CRM implementations, modernized 50–60% of legacy CRM UIs, and reduced reporting latency by approximately 40%. I also developed Python/FastAPI services for R-YaBot, a RAG-based application integrating multiple LLM providers and external AI services.',
  location: 'Nagpur, Maharashtra, India',
  email: 'nilesh.chikhle.career@gmail.com',
  secondaryEmail: 'chikhlenilesh@gmail.com',
  phone: '+91 8208654908',
  githubUrl: 'https://github.com/iamnileshchikhle',
  linkedinUrl: 'https://www.linkedin.com/in/nileshchikhle/',
  portfolioUrl: 'https://iamnileshchikhle.github.io/portfolio/',
  portraitImage,
  studioImage,
};

export const OPEN_TO_WORK = {
  year: 2027,
  details: [
    {
      label: 'Roles',
      value: 'Senior PHP Developer, Senior Backend Engineer, Full-Stack Engineer (PHP / React.js)',
    },
    { label: 'Joining', value: 'Immediately' },
    { label: 'Locations', value: 'Nagpur, Pune, Bangalore, Hyderabad, Mumbai, or remote in India' },
    { label: 'Work style', value: 'Office, hybrid or remote' },
    { label: 'Job type', value: 'Full-time, permanent' },
  ],
};

export const PROOF_METRICS: PortfolioMetric[] = [
  {
    value: '5 Years',
    label: 'Full-Stack & API Experience',
    context: 'BFSI & enterprise CRM systems with PHP, React.js & SQL',
  },
  {
    value: '5 CRM',
    label: 'BFSI CRM Implementations',
    context: 'Customer onboarding, secure AWS document integrations & audit tracking',
  },
  {
    value: '50–60%',
    label: 'Legacy CRM Modernized',
    context: 'Modernized legacy screens with React.js and modular PHP REST APIs',
  },
  {
    value: '4 Devs',
    label: 'Engineering Team Led',
    context: 'Sprint planning, architecture guidance, debugging & GitHub PR reviews',
  },
];

export const FEATURED_PROJECTS: FeaturedProject[] = [
  {
    id: 'resumeiq-ai',
    title: 'ResumeIQ AI',
    tagline: 'AI-powered resume builder, live ATS scoring & print-ready PDF studio',
    category: 'Full-Stack',
    year: '2026',
    featured: true,
    description:
      'A responsive web and mobile resume builder pairing a live multi-template editor with semantic Applicant Tracking System (ATS) scoring, job description alignment, Gmail authentication, Firestore real-time sync, and Stripe subscriptions.',
    architectureHighlights: [
      'Server-side ATS evaluation with automatic retry & model failover resilience plus an offline deterministic scoring engine.',
      'Vector text @media print engine across Modern Precision, Classic Executive, and Compact Technical PDF layouts.',
      'Real-time Firestore persistence with hardened security rules, 72-hour server-verified trial, and Stripe Checkout.',
    ],
    stack: ['TypeScript', 'React', 'Node.js', 'Express', 'Firestore', 'Stripe', 'Gemini AI'],
    coverImage: resumeIqCoverImage,
    githubRepo: GITHUB_REPOSITORIES.resumeIqAi,
    githubUrl: `https://github.com/${GITHUB_REPOSITORIES.resumeIqAi}`,
  },
  {
    id: 'task-management',
    title: 'Task & Workflow Management Application',
    tagline: 'Containerized PHP 8.2 and React.js task manager with role-based access',
    category: 'Full-Stack',
    year: 'Personal project',
    description:
      'A full-stack task management app with secure cookie-based JWT sign-in, separate Admin and User roles, and activity audit logs.',
    architectureHighlights: [
      'JWT authentication stored in HttpOnly, Secure, SameSite cookies.',
      'Role-based access control for Admin and User accounts.',
      'Activity audit logs, with the whole app containerized in Docker.',
    ],
    stack: ['PHP 8.2', 'MySQL', 'React.js', 'Docker', 'JWT'],
    coverImage: taskAppCoverImage,
  },
  {
    id: 'mulesoft-oracle-integration',
    title: 'MuleSoft API & Oracle Database Integration',
    tagline: 'RESTful Mule 4 flows with DataWeave 2.0 & parameterized Oracle CRUD',
    category: 'Backend',
    year: '2026',
    description:
      'Independent enterprise integration project implementing RESTful HTTP listener flows in Mule 4 (Anypoint Studio) with DataWeave 2.0 payload transformations and parameterized Oracle Database Connector operations.',
    architectureHighlights: [
      'Designed RAML / APIkit-aligned REST endpoints executing parameterized Oracle SELECT, INSERT, and UPDATE operations.',
      'Built reusable DataWeave 2.0 transformations for clean request validation and structured JSON responses.',
      'Validated end-to-end API behavior, error handling, and SQL execution using Postman and cURL test suites.',
    ],
    stack: ['MuleSoft (Mule 4)', 'Anypoint Studio', 'DataWeave 2.0', 'RAML', 'Oracle DB', 'Postman'],
    coverImage: muleSoftCoverImage,
    githubRepo: GITHUB_REPOSITORIES.muleLearning,
    githubUrl: `https://github.com/${GITHUB_REPOSITORIES.muleLearning}`,
  },
  {
    id: 'crm-modernization',
    title: 'Enterprise BFSI CRM Modernization & Integrations',
    tagline: '5 BFSI CRM implementations, 50–60% legacy UI migration & API integrations',
    category: 'Enterprise',
    year: '2021 – 2026',
    description:
      'Delivered 5 enterprise BFSI CRM implementations and modernized 50–60% of legacy UIs with modular React.js components and PHP REST APIs.',
    architectureHighlights: [
      'Integrated Meta WhatsApp, Gupshup SMS/WhatsApp, Google Calendar, and Microsoft 365 via Microsoft Entra ID (Azure AD) and Microsoft Graph API for inbound/outbound email routing and bi-directional calendar sync.',
      'Developed custom V8 REST APIs, automated logic hooks, data deduplication engines, and granular RBAC aligned with BFSI data security standards.',
      'Optimized SQL queries and indexes to improve reporting latency by approximately 40%, and reduced duplicate customer records by approximately 30%.',
    ],
    stack: ['React.js', 'Redux', 'Material UI', 'PHP MVC', 'SuiteCRM', 'Microsoft Graph API', 'MySQL', 'SQL Server', 'Oracle'],
    coverImage: studioImage,
  },
  {
    id: 'green-room',
    title: 'Greenroom',
    tagline: 'Resume-driven spoken interview rehearsal & fixed-rubric scoring',
    category: 'Full-Stack',
    year: '2026',
    description:
      'Upload a resume, answer tailored technical questions aloud, and receive structured rubric evaluations on how convincingly you defend your own work. Built with a single cross-platform Expo codebase for iOS, Android, and Web backed by Node.js, Express, and MongoDB.',
    architectureHighlights: [
      'Server-authoritative architecture: prompts, rubrics, and scoring rules live strictly on the backend for instant tuning without binary releases.',
      'Versioned /api/v1 contract with remote feature flags and minimum supported app version checks.',
      'Cross-platform Expo client focused cleanly on audio capture, live meters, and low-latency transcript display.',
    ],
    stack: ['JavaScript', 'Node.js', 'Express', 'MongoDB', 'Expo', 'React Native'],
    coverImage: systemsArchitectureCoverImage,
    githubRepo: GITHUB_REPOSITORIES.greenRoom,
    githubUrl: `https://github.com/${GITHUB_REPOSITORIES.greenRoom}`,
  },
  {
    id: 'git-profile-explorer',
    title: 'Git Profile Explorer',
    tagline: 'Shareable developer ID-badge lookup with provider adapter architecture',
    category: 'Frontend',
    year: '2026',
    description:
      'A React application that looks up any public GitHub profile and renders it as a clean, shareable ID-badge record with linked social accounts, URL-synced queries (?u=<handle>), recent search history, and a live hourly API rate-limit readout.',
    architectureHighlights: [
      'Decoupled provider adapter registry (providers/githubProvider.js) so additional platforms can be added without modifying UI components.',
      'Live GitHub response-header inspection exposing remaining hourly API quota and distinct error recovery copy.',
      'Shareable deep-link query params with localStorage recent lookup persistence and responsive light/dark themes.',
    ],
    stack: ['React 18', 'JavaScript', 'Axios', 'GitHub REST API', 'CSS'],
    coverImage: profileViewerCoverImage,
    githubRepo: GITHUB_REPOSITORIES.profileExplorer,
    githubUrl: `https://github.com/${GITHUB_REPOSITORIES.profileExplorer}`,
  },
];

export const EXPERIENCES: ExperienceItem[] = [
  {
    id: 'simpleworks-senior',
    role: 'Senior Software Engineer (joined as Software Developer)',
    company: 'SimpleWorks Solutions Pvt. Ltd.',
    location: 'Nagpur, India',
    period: 'Nov 2021 – Oct 2026',
    summary:
      'Architected and modernized enterprise BFSI and CRM platforms, led a 4-developer team, and delivered full-stack, API, and RAG-based AI solutions.',
    highlights: [
      'Multi-Database Support: Engineered a generic database abstraction layer that added Oracle and SQL Server support to SimpleCRM, a SuiteCRM/Symfony-based product that originally ran only on MySQL.',
      'Database Performance: Tuned SQL queries, composite indexes, and stored procedures across MySQL, SQL Server, and Oracle, cutting reporting latency by about 40%, and fixed PHP memory bottlenecks in large batch jobs.',
      'Caching & Background Jobs: Built Redis caching, PHP cron schedulers, and queue workers for SLA escalations, automated notifications, bulk data sync, and periodic reconciliation.',
      'PHP & SuiteCRM Development: Developed custom modules, V8 APIs, Composer packages, and logic hooks, and led SuiteCRM upgrades. Automated deduplication reduced duplicate customer records by about 30%.',
      'React.js Modernization: Led the migration of 50–60% of legacy CRM screens to React.js, Redux, and Material UI with modular PHP REST APIs, covering agent workflows, dashboards, and customer tracking.',
      'Email-to-Ticket: Built an IMAP pipeline supporting Basic Auth, OAuth 2.0, and Microsoft OAuth (XOAUTH2) that turns customer emails and attachments into CRM tickets.',
      'WhatsApp & Instagram Tickets: Integrated Meta WhatsApp and Instagram messaging through webhooks, creating support tickets from messages and media with automatic agent assignment.',
      'API Integrations: Built REST APIs and two-way calendar sync with Google Calendar and Microsoft 365 (Graph API, Azure AD), plus Gupshup SMS and WhatsApp messaging.',
      'Team Leadership & Delivery: Led 4 developers through sprint planning, mentoring, and code reviews. Delivered 5 BFSI CRM implementations with onboarding workflows, AWS S3 document management, and audit tracking.',
      'DevOps & Security: Set up Docker, Nginx, and GitHub Actions pipelines, and applied prepared statements, CSRF/XSS protection, RBAC, and encrypted secret management.',
      'AI Product (R-YaBot): Developed Python/FastAPI services for a RAG-based application that connects several LLM providers.',
    ],
    stack: ['PHP 8+', 'SuiteCRM', 'Symfony', 'React.js', 'Python', 'FastAPI', 'RAG', 'REST APIs', 'MySQL', 'SQL Server', 'Oracle', 'Team Leadership'],
  },
];

export const SKILL_GROUPS: SkillGroup[] = [
  {
    category: 'PHP & Backend',
    items: [
      'PHP 8+ (OOP, MVC, Composer)',
      'Symfony',
      'SuiteCRM',
      'SugarCRM',
      'REST APIs',
      'Microservices',
      'Logic Hooks',
      'Cron Schedulers',
      'Python (FastAPI)',
    ],
  },
  {
    category: 'Frontend',
    items: [
      'React.js',
      'Redux',
      'Material UI',
      'JavaScript (ES6+)',
      'HTML5',
      'CSS3',
      'Bootstrap',
    ],
  },
  {
    category: 'Databases & Caching',
    items: [
      'MySQL',
      'SQL Server (MSSQL)',
      'Oracle',
      'Redis',
      'Query Optimization',
      'Indexing',
      'Stored Procedures',
    ],
  },
  {
    category: 'Cloud & DevOps',
    items: [
      'AWS S3 (Pre-signed URLs, IAM)',
      'Docker',
      'Docker Compose',
      'Nginx',
      'GitHub Actions (CI/CD)',
      'Linux',
      'Git',
    ],
  },
  {
    category: 'Security & Integrations',
    items: [
      'OAuth 2.0',
      'JWT',
      'RBAC',
      'CSRF/XSS Protection',
      'Webhooks',
      'Microsoft Graph API',
      'Azure AD',
      'Meta WhatsApp & Instagram APIs',
      'IMAP',
    ],
  },
  {
    category: 'Engineering Practices',
    items: [
      'PHPUnit',
      'SOLID',
      'Design Patterns',
      'Code Reviews',
      'Agile/Scrum',
      'Jira',
      'Postman',
      'AI-Assisted Development',
    ],
  },
  {
    category: 'Personal Projects',
    items: [
      'Node.js',
      'Express.js',
      'TypeScript',
      'MongoDB',
    ],
  },
];

export const CREDENTIALS: CredentialItem[] = [
  {
    id: 'ghru-btech',
    kind: 'Education',
    title: 'Bachelor of Technology (B.Tech)',
    issuer: 'G.H. Raisoni University',
    period: '2021',
    highlight: 'Computer Science',
    details:
      'Strong foundation in Data Structures, Algorithms, Object-Oriented Programming, Database Management Systems, Web Development, and Software Engineering.',
  },
  {
    id: 'gcp-genai-leader',
    kind: 'Course',
    title: 'Generative AI Leader exam-prep course',
    issuer: 'Udemy (in28Minutes)',
    period: 'Oct 2026',
    highlight: 'Course Completion',
    details:
      'Completed a 9-hour course preparing for the Google Cloud Generative AI Leader exam.',
  },
  {
    id: 'shining-star',
    kind: 'Recognition',
    title: 'Shining Star Award',
    issuer: 'SimpleWorks Solution',
    period: '',
    highlight: 'Performance Award',
    details:
      'Recognized for high-impact enterprise BFSI CRM deliveries, legacy-to-modern architectural leadership, and dependable production incident resolution.',
  },
];
