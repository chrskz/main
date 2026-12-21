export interface ProjectItem {
  name: string
  description: string
  status?: string
  url?: string
  repoLabel?: string
}

const projectLinks = {
  lmWebui: 'https://github.com/lm-webui/lm-webui',
  zetoAi: 'https://zetoai.co',
  cookieweb: 'https://cookieweb.id',
  pixlKomputer: 'https://pixlkomputer.com',
} as const

export const siteConfig = {
  wordmark: '/chris-notes',
  name: 'Chris K.Z.',
  role: 'AI Infrastructure & Full-Stack Engineering',
  githubUrl: 'https://github.com/chrskz',
  linkedinUrl: 'https://linkedin.com/in/christopher-kusprajudi',
  projectLinks,
  projects: [
    {
      name: 'LM-WebUI',
      description:
        'A local multimodal AI workspace with inference management, RAG capabilities, and privacy focused.',
      status: 'Active',
      url: projectLinks.lmWebui,
      repoLabel: 'Repository',
    },
    {
      name: 'ZetoAI',
      description:
        'An agentic chat and LLM gateway platform focused on multi agent, cross-platform access, and API routing.',
      status: 'Active',
      url: projectLinks.zetoAi,
      repoLabel: 'zetoai.co',
    },
    {
      name: 'cookieweb.id',
      description: 'An AI website builder for creating and launching websites and landing-pages quickly.',
      status: 'Active',
      url: projectLinks.cookieweb,
      repoLabel: 'cookieweb.id',
    },
    {
      name: 'Pixl Komputer',
      description: 'Custom PC build services for workstations, creators, and local AI PC.',
      status: 'Active',
      url: projectLinks.pixlKomputer,
      repoLabel: 'pixlkomputer.com',
    },
  ] as ProjectItem[],
}
