// Phase 1 local data. Same shape as the Phase 2 `projects` table (see src/types.ts).
// Anything in [square brackets] is a placeholder: replace it with the real thing before you share the site.

import type { Project } from '../types'

export const projects: Project[] = [
  {
    id: 'p-go-kart',
    slug: 'go-kart',
    title: 'Go-Kart Build',
    type: 'physical',
    status: 'in progress',
    tagline: 'A go-kart designed in SolidWorks and built from the ground up with a team of friends.',
    summary:
      'A team build of a go-kart: designed in CAD, then fabricated, welded and wired by hand. ' +
      '[Add 2–3 sentences: why you started it, what the goal is (e.g. top speed, a race, a budget target), and where it stands now.]',
    cover_image: '/media/go-kart/cover.svg',
    cover_alt: 'Placeholder line drawing of a go-kart in side profile',
    start_date: '2026-01-10', // [placeholder: real start date]
    tags: ['CAD', 'SolidWorks', 'Fabrication', 'Welding', 'Electrical'],
    my_role: 'Generalist on a small team. Mainly CAD and assembly, plus fabrication, welding, electrical and engine work.',
    my_contributions: [
      'Modelled the frame and major assemblies in SolidWorks',
      'Led assembly of the chassis and drivetrain',
      'Fabricated and welded frame members',
      'Wired the electrical system and worked on the engine',
    ],
    external_links: [{ label: 'Team site', url: 'https://example.com/team-site' }],
    specs: [
      { label: 'Engine', value: '[e.g. 212cc 4-stroke]' },
      { label: 'Frame material', value: '[e.g. 4130 chromoly tube]' },
      { label: 'Weight', value: '[e.g. 75 kg dry]' },
      { label: 'Top speed', value: '[e.g. 60 km/h, target]' },
      { label: 'Budget', value: '[e.g. $1,200]' },
    ],
    sort_order: 1,
    published: true,
  },
  {
    id: 'p-brokebites',
    slug: 'brokebites',
    title: 'BrokeBites',
    type: 'digital',
    status: 'in progress', // [placeholder: 'in progress', 'complete' or 'paused']
    tagline: '[One line: what BrokeBites does and who it is for.]',
    summary:
      '[2–3 sentences: the problem BrokeBites solves, who uses it, and where it stands now ' +
      '(idea, prototype, launched, number of users).]',
    cover_image: '/media/brokebites/cover.svg',
    cover_alt: 'Placeholder cover with the BrokeBites name',
    start_date: '2026-01-01', // [placeholder: real start date]
    tags: ['[e.g. Web app]', '[e.g. Mobile]'],
    my_role: '[e.g. Solo founder: design, frontend and backend.]',
    my_contributions: [
      '[What you designed]',
      '[What you built]',
      '[A result: users, launch, something you learned]',
    ],
    external_links: [
      { label: 'Live app', url: 'https://example.com/brokebites' }, // [placeholder URL]
    ],
    tech_stack: ['[e.g. React]', '[e.g. Supabase]'],
    sort_order: 2,
    published: true,
  },
  {
    id: 'p-sample-digital',
    slug: 'sample-digital-project',
    title: 'Shop Inventory App',
    type: 'digital',
    status: 'complete',
    tagline: 'Sample digital project: shows the layout for apps, websites and SaaS. Delete me.',
    summary:
      'This is sample content so you can see how a digital project looks: tech stack chips instead of a specs table, ' +
      'and link buttons for the live app and the repo. Delete this entry (and its updates) from src/content when you add a real one.',
    cover_image: '/media/sample/cover.svg',
    cover_alt: 'Placeholder wireframe of a web app dashboard',
    start_date: '2025-09-01',
    tags: ['Web app', 'Sample'],
    my_role: 'Solo: design, frontend and backend.',
    my_contributions: ['Designed the UI', 'Built the frontend and API', 'Deployed and maintained it'],
    external_links: [
      { label: 'Live app', url: 'https://example.com' },
      { label: 'Repo', url: 'https://github.com' },
    ],
    tech_stack: ['React', 'TypeScript', 'Supabase', 'Tailwind CSS', 'Vercel'],
    sort_order: 3,
    published: true,
    sample: true,
  },
]
