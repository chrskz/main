export interface ProjectItem {
  name: string
  description: string
  status?: string
  url?: string
  repoLabel?: string
}

export const siteConfig = {
  wordmark: '/chris-notes',
  name: 'Chris K.Z.',
  role: 'AI Infrastructure & Full-Stack Engineering',
  githubUrl: 'https://github.com/ztf',
  linkedinUrl: 'https://linkedin.com',
  projects: [
    {
      name: 'LM-WebUI',
      description:
        'A local multimodal AI workspace with inference management and RAG capabilities.',
      status: 'Active',
    },
    {
      name: 'Zeto',
      description:
        'An LLM routing and inference infrastructure project focused on model access, routing, and privacy.',
      status: 'In development',
    },
    {
      name: 'Orcanium',
      description:
        'A cognitive state and persistent memory architecture for agent systems.',
      status: 'Research',
    },
  ] as ProjectItem[],
}
