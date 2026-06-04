import { create } from 'zustand'

export interface Project {
  id: string
  encodedPath: string
  originalPath: string
  sessionCount: number
  lastActiveTime: string | null
}

export interface Session {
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

interface AppState {
  projects: Project[]
  selectedProject: Project | null
  sessions: Session[]
  selectedSession: Session | null
  projectsLoading: boolean
  sessionsLoading: boolean
  projectSearchText: string
  sessionSearchText: string

  loadProjects: () => Promise<void>
  selectProject: (project: Project) => Promise<void>
  selectSession: (session: Session | null) => void
  setProjectSearchText: (text: string) => void
  setSessionSearchText: (text: string) => void
  getFilteredProjects: () => Project[]
  getFilteredSessions: () => Session[]
}

export const useAppStore = create<AppState>((set, get) => ({
  projects: [],
  selectedProject: null,
  sessions: [],
  selectedSession: null,
  projectsLoading: false,
  sessionsLoading: false,
  projectSearchText: '',
  sessionSearchText: '',

  loadProjects: async () => {
    set({ projectsLoading: true })
    try {
      const projects = await window.api.getProjects()
      set({ projects, projectsLoading: false })
    } catch {
      set({ projectsLoading: false })
    }
  },

  selectProject: async (project: Project) => {
    set({ selectedProject: project, sessionsLoading: true, sessions: [], selectedSession: null })
    try {
      const sessions = await window.api.getSessions(project.encodedPath)
      set({ sessions, sessionsLoading: false })
    } catch {
      set({ sessionsLoading: false })
    }
  },

  selectSession: (session: Session | null) => {
    set({ selectedSession: session })
  },

  setProjectSearchText: (text: string) => {
    set({ projectSearchText: text })
  },

  setSessionSearchText: (text: string) => {
    set({ sessionSearchText: text })
  },

  getFilteredProjects: () => {
    const { projects, projectSearchText } = get()
    if (!projectSearchText.trim()) return projects
    const keyword = projectSearchText.toLowerCase()
    return projects.filter((p) => p.originalPath.toLowerCase().includes(keyword))
  },

  getFilteredSessions: () => {
    const { sessions, sessionSearchText } = get()
    if (!sessionSearchText.trim()) return sessions
    const keyword = sessionSearchText.toLowerCase()
    return sessions.filter(
      (s) =>
        s.firstPrompt.toLowerCase().includes(keyword) ||
        (s.summary && s.summary.toLowerCase().includes(keyword))
    )
  }
}))
