interface Project {
  id: string
  encodedPath: string
  originalPath: string
  sessionCount: number
  lastActiveTime: string | null
}

interface Session {
  sessionId: string
  projectPath: string
  firstPrompt: string
  summary: string | null
  messageCount: number
  created: string
  modified: string
  gitBranch: string
  isSidechain: boolean
  jsonlPath: string
}

interface WindowApi {
  getProjects: () => Promise<Project[]>
  getSessions: (encodedPath: string) => Promise<Session[]>
  resumeSession: (projectPath: string, sessionId: string) => Promise<{ success: boolean; error?: string }>
  newSession: (projectPath: string) => Promise<{ success: boolean; error?: string }>
  selectFolder: () => Promise<{ canceled: boolean; path?: string }>
}

declare global {
  interface Window {
    api: WindowApi
  }
}

export type { Project, Session, WindowApi }
