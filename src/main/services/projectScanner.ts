import { app } from 'electron'
import { readdir, readFile, stat } from 'fs/promises'
import { join } from 'path'

export interface ProjectInfo {
  id: string
  encodedPath: string
  originalPath: string
  sessionCount: number
  lastActiveTime: string | null
}

interface SessionsIndex {
  version: number
  entries: Array<{
    sessionId: string
    modified: string
    messageCount: number
  }>
  originalPath: string
}

async function getClaudeProjectsDir(): Promise<string> {
  const homeDir = app.getPath('home')
  return join(homeDir, '.claude', 'projects')
}

function decodeProjectPath(encodedPath: string): string {
  let decoded = encodedPath
  if (/^[A-Z]-/.test(decoded)) {
    decoded = decoded[0] + ':' + decoded.slice(1)
  }
  decoded = decoded.replace(/-/g, '\\')
  return decoded
}

export async function scanProjects(): Promise<ProjectInfo[]> {
  const projectsDir = await getClaudeProjectsDir()

  let entries: string[]
  try {
    entries = await readdir(projectsDir)
  } catch {
    return []
  }

  const projects: ProjectInfo[] = []

  for (const entry of entries) {
    const entryPath = join(projectsDir, entry)
    let entryStat
    try {
      entryStat = await stat(entryPath)
    } catch {
      continue
    }

    if (!entryStat.isDirectory()) {
      continue
    }

    let originalPath = decodeProjectPath(entry)
    let sessionCount = 0
    let lastActiveTime: string | null = null

    const indexPath = join(entryPath, 'sessions-index.json')
    try {
      const indexContent = await readFile(indexPath, 'utf-8')
      const index: SessionsIndex = JSON.parse(indexContent)

      if (index.originalPath) {
        originalPath = index.originalPath
      }

      if (Array.isArray(index.entries)) {
        sessionCount = index.entries.length

        let latestModified: string | null = null
        for (const session of index.entries) {
          if (session.modified) {
            if (!latestModified || session.modified > latestModified) {
              latestModified = session.modified
            }
          }
        }
        lastActiveTime = latestModified
      }
    } catch {
      try {
        const files = await readdir(entryPath)
        const jsonlFiles = files.filter((f) => f.endsWith('.jsonl'))
        sessionCount = jsonlFiles.length
      } catch {
        continue
      }
    }

    projects.push({
      id: entry,
      encodedPath: entry,
      originalPath,
      sessionCount,
      lastActiveTime
    })
  }

  projects.sort((a, b) => {
    if (!a.lastActiveTime) return 1
    if (!b.lastActiveTime) return -1
    return b.lastActiveTime.localeCompare(a.lastActiveTime)
  })

  return projects
}
