import { app } from 'electron'
import { readdir, readFile, stat } from 'fs/promises'
import { join } from 'path'

export interface SessionInfo {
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

interface SessionsIndex {
  version: number
  entries: Array<{
    sessionId: string
    fullPath: string
    fileMtime: number
    firstPrompt: string
    summary: string | null
    messageCount: number
    created: string
    modified: string
    gitBranch: string
    projectPath: string
    isSidechain: boolean
  }>
  originalPath: string
}

export async function getSessions(encodedPath: string): Promise<SessionInfo[]> {
  const homeDir = app.getPath('home')
  const projectDir = join(homeDir, '.claude', 'projects', encodedPath)

  const indexPath = join(projectDir, 'sessions-index.json')
  try {
    const indexContent = await readFile(indexPath, 'utf-8')
    const index: SessionsIndex = JSON.parse(indexContent)

    if (!Array.isArray(index.entries)) {
      return []
    }

    const sessions: SessionInfo[] = index.entries.map((entry) => ({
      sessionId: entry.sessionId,
      projectPath: entry.projectPath || index.originalPath || '',
      firstPrompt: entry.firstPrompt || 'No prompt',
      summary: entry.summary || null,
      messageCount: entry.messageCount || 0,
      created: entry.created || '',
      modified: entry.modified || '',
      gitBranch: entry.gitBranch || '',
      isSidechain: entry.isSidechain || false,
      jsonlPath: entry.fullPath || join(projectDir, `${entry.sessionId}.jsonl`)
    }))

    sessions.sort((a, b) => {
      if (!a.modified) return 1
      if (!b.modified) return -1
      return b.modified.localeCompare(a.modified)
    })

    return sessions
  } catch {
    return await getSessionsFromDir(projectDir)
  }
}

async function getSessionsFromDir(projectDir: string): Promise<SessionInfo[]> {
  let files: string[]
  try {
    files = await readdir(projectDir)
  } catch {
    return []
  }

  const jsonlFiles = files.filter((f) => f.endsWith('.jsonl'))
  const sessions: SessionInfo[] = []

  for (const file of jsonlFiles) {
    const filePath = join(projectDir, file)
    try {
      const fileStat = await stat(filePath)
      const sessionId = file.replace('.jsonl', '')
      sessions.push({
        sessionId,
        projectPath: '',
        firstPrompt: 'No prompt',
        summary: null,
        messageCount: 0,
        created: fileStat.birthtime.toISOString(),
        modified: fileStat.mtime.toISOString(),
        gitBranch: '',
        isSidechain: false,
        jsonlPath: filePath
      })
    } catch {
      continue
    }
  }

  sessions.sort((a, b) => b.modified.localeCompare(a.modified))
  return sessions
}
