export type BlogCategory =
  | 'AI Infrastructure'
  | 'LLM Inference'
  | 'Software Engineering'
  | 'Hardware & Computing'
  | 'Research Notes'

export interface BlogPost {
  slug: string
  title: string
  description: string
  date: string
  updatedDate?: string
  category?: BlogCategory
  tags?: string[]
  content: string
}
