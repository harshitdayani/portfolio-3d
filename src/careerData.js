// Everything the journey shows comes from this file. Add a stage to STAGES and
// the path, camera stops, cards and timeline all grow to fit it.
//
// buildingStyle: campus | brickStudio | videoStudio | midrise | tower | lab | hub (journey/Buildings.jsx)
// avatarTier:    0 to 6, see OUTFITS in journey/Character.jsx

export const PROFILE = {
  name: 'Harshit Dayani',
  title: 'Full-stack and AI engineer',
  location: 'Hyderabad, India',
  availability: 'Available in 30 to 45 days, remote, hybrid or on-site.',
  links: {
    email: 'mailto:updates.toharshit@gmail.com',
    hire: 'mailto:updates.toharshit@gmail.com?subject=We%20would%20like%20to%20hire%20you',
    linkedin: 'https://www.linkedin.com/in/harshitdayani',
    github: 'https://github.com/harshitdayani',
    portfolio: 'https://harshitt-dev.vercel.app',
    resume: '/Harshit-Dayani-Resume.pdf',
  },
}

const STAGES = [
  {
    id: 'jecrc',
    company: 'JECRC University',
    sign: 'JECRC UNIVERSITY',
    role: 'B.Tech in Computer Science',
    period: '2014 to 2018',
    year: '2018',
    short: 'Graduated',
    domain: 'Education',
    location: 'Jaipur, India',
    highlights: [
      'Graduated in 2018 with a Bachelor of Technology in Computer Science.',
      'Walked out with a degree and started the path you are about to follow.',
    ],
    metrics: [],
    techStack: ['Computer Science'],
    buildingStyle: 'campus',
    avatarTier: 0,
  },
  {
    id: 'hippo-cabs',
    company: 'Hippo Cabs',
    sign: 'HIPPO CABS',
    role: 'Full Stack Developer',
    period: 'Jan 2019 to Jun 2020',
    year: '2019',
    short: 'Hippo Cabs',
    domain: 'Travel',
    location: 'On-site, India',
    highlights: [
      'Built real-time pick-up and drop-off tracking and route distances with the Google Maps API.',
      'Built responsive React.js screens from design specs, and REST APIs for system and user alerts.',
      'Integrated Razorpay so every cab booking could be paid online.',
    ],
    metrics: [],
    techStack: ['React.js', 'REST APIs', 'Google Maps API', 'Razorpay'],
    buildingStyle: 'brickStudio',
    avatarTier: 1,
  },
  {
    id: 'coffeebeans',
    company: 'CoffeeBeans Technologies',
    sign: 'COFFEEBEANS',
    role: 'Software Developer',
    period: 'Jun 2020 to Jan 2021',
    year: '2020',
    short: 'CoffeeBeans',
    domain: 'Ed-tech',
    location: 'Remote, India',
    highlights: [
      'Built core features of the Angular 9 app learningpod.in on REST APIs with real-time data.',
      'Engineered the video player that securely delivers class recordings to students.',
      'Designed and built the admin module for teacher and institute accounts.',
    ],
    metrics: [],
    techStack: ['Angular 9', 'REST APIs'],
    buildingStyle: 'videoStudio',
    avatarTier: 2,
  },
  {
    id: 'neosoft',
    company: 'NeoSOFT Technologies',
    sign: 'NEOSOFT',
    role: 'Software Engineer',
    period: 'Jan 2021 to Jul 2022',
    year: '2021',
    short: 'NeoSOFT',
    domain: 'Insurance',
    location: 'Remote, India (CMMi Level 5)',
    highlights: [
      'Integrated Auth0 sign-in, with its screens and SendGrid account emails.',
      'Designed AWS Lambda functions that made the app faster and easier to scale.',
      'Built the shared component library that keeps the interface consistent.',
    ],
    metrics: [
      { value: '50+', label: 'API call types on Lambda' },
      { value: '20+', label: 'shared components' },
      { value: '3', label: 'platform teams served' },
    ],
    techStack: ['Auth0', 'SendGrid', 'AWS Lambda', 'Component libraries'],
    buildingStyle: 'midrise',
    avatarTier: 3,
  },
  {
    id: 'zemoso',
    company: 'Zemoso Technologies',
    sign: 'ZEMOSO',
    role: 'Senior Software Engineer III',
    period: 'Jul 2022 to Apr 2026',
    year: '2022',
    short: 'Zemoso',
    domain: 'Industrial analytics',
    location: 'Remote, India',
    highlights: [
      'Owned features end to end in a client-facing Angular and Node.js app, and led its Measurement Panel.',
      'Built fast PostgreSQL APIs and Python microservices, and automated data pipelines on Iguazio.',
      'Drove the Angular 16 upgrade and led a zero-downtime GitHub migration across teams.',
    ],
    metrics: [
      { value: '4+', label: 'major releases' },
      { value: '15+', label: 'security issues resolved' },
      { value: '20+', label: 'upgrade issues solved' },
      { value: '3', label: 'repositories moved, zero downtime' },
      { value: '5+', label: 'services on the pipelines' },
    ],
    techStack: ['Angular 16', 'Node.js', 'Python', 'PostgreSQL', 'Iguazio MLOps', 'Checkmarx', 'SonarQube'],
    buildingStyle: 'tower',
    avatarTier: 4,
  },
  {
    id: 'mnd',
    company: 'MND',
    sign: 'MND',
    role: 'Full Stack and AI Engineer',
    period: 'May 2026 to now',
    year: '2026',
    short: 'MND',
    domain: 'Fixed income technology',
    location: 'Remote, India. Client: a global investment management firm',
    highlights: [
      'Built a tool that shows which database fields are in use and when, replacing a slow manual check.',
      'Worked on the MSRB EMMA pipeline that brings issuers’ disclosures to portfolio managers.',
      'Built a release and change request tracker fed by Azure DevOps.',
      'Builds daily with Cursor and several AI models, choosing models and context to cut token cost.',
    ],
    metrics: [],
    techStack: ['Angular', 'Node.js', 'Python', 'SQL', 'Azure', 'Docker', 'AKS', 'Cursor'],
    buildingStyle: 'lab',
    avatarTier: 5,
  },
  {
    id: 'today',
    company: 'Full-stack and AI hub',
    sign: 'OPEN TO WORK',
    role: 'What I bring to your team',
    period: 'Present day',
    year: 'Now',
    short: 'Hire me',
    domain: '7+ years of experience',
    location: 'Hyderabad, India',
    highlights: [],
    metrics: [],
    techStack: [],
    buildingStyle: 'hub',
    avatarTier: 6,
  },
]

// Stations sit STATION_GAP apart and weave gently front to back.
export const STATION_GAP = 19
export const CAREER_STAGES = STAGES.map((stage, i) => ({
  ...stage,
  pathwayPosition: [i * STATION_GAP, 0, Math.sin(i * 2.1) * 2.6],
}))

export const SKILLS = [
  { group: 'Front end', items: ['Angular', 'React', 'TypeScript', 'JavaScript', 'HTML5', 'CSS3', 'SCSS', 'Bootstrap', 'Material UI', 'D3.js', 'Micro frontends'] },
  { group: 'Back end', items: ['Node.js', 'Express.js', 'Python', 'REST APIs', 'GraphQL', 'PHP'] },
  { group: 'AI', items: ['Generative AI', 'Claude API', 'MCP', 'RAG', 'Agentic workflows', 'Tool calling', 'Prompt engineering', 'Token and cost optimization', 'Cursor'] },
  { group: 'Data', items: ['SQL', 'PostgreSQL', 'MongoDB', 'MySQL', 'Aqua Data Studio'] },
  { group: 'Cloud and DevOps', items: ['AWS Lambda', 'Azure', 'AKS', 'Docker', 'Azure DevOps', 'Jenkins', 'ArgoCD', 'Iguazio MLOps', 'Git', 'Jira', 'CI/CD', 'Checkmarx', 'SonarQube'] },
  { group: 'Sign-in and payments', items: ['Auth0', 'SendGrid', 'Razorpay', 'Google Maps API'] },
]

export const PROJECTS = [
  {
    name: 'RAG-based AI chatbot with MCP',
    period: '2025 to now, in development',
    text: 'Answers from local and remote sources through the Claude API and MCP, with self-correcting agent loops and native tool calling.',
    techStack: ['Node.js', 'TypeScript', 'React', 'Claude API', 'MCP', 'RAG'],
  },
  {
    name: 'Full-stack job portal',
    period: 'Jan to Mar 2023',
    text: 'A job portal with sign-in, listings, filters and user dashboards, built independently.',
    techStack: ['Angular', 'Node.js', 'Express', 'MongoDB'],
  },
]

export const CERTIFICATIONS = [
  { name: 'Claude with Anthropic API', detail: 'Anthropic, Mar 2026' },
  { name: 'MCP: Advanced Topics', detail: 'Anthropic, Apr 2026' },
  { name: 'Claude Code in Action', detail: 'Anthropic' },
  { name: 'Intro to MCP', detail: 'Anthropic' },
  { name: 'AI Fluency: Frameworks & Foundations', detail: 'Anthropic' },
]
