import { ipcMain, shell, dialog, BrowserWindow } from 'electron'
import { scanProjects } from '../services/projectScanner'
import { getSessions } from '../services/sessionParser'
import { launchResumeSession, launchNewSession } from '../services/terminalLauncher'

export function registerIpcHandlers(): void {
  ipcMain.handle('get-projects', async () => {
    try {
      return await scanProjects()
    } catch (error) {
      console.error('Failed to scan projects:', error)
      return []
    }
  })

  ipcMain.handle('get-sessions', async (_event, encodedPath: string) => {
    try {
      return await getSessions(encodedPath)
    } catch (error) {
      console.error('Failed to get sessions:', error)
      return []
    }
  })

  ipcMain.handle(
    'resume-session',
    async (_event, projectPath: string, sessionId: string) => {
      try {
        await launchResumeSession(projectPath, sessionId)
        return { success: true }
      } catch (error) {
        console.error('Failed to resume session:', error)
        return { success: false, error: String(error) }
      }
    }
  )

  ipcMain.handle(
    'new-session',
    async (_event, projectPath: string) => {
      try {
        await launchNewSession(projectPath)
        return { success: true }
      } catch (error) {
        console.error('Failed to create new session:', error)
        return { success: false, error: String(error) }
      }
    }
  )

  ipcMain.handle('select-folder', async () => {
    const win = BrowserWindow.getFocusedWindow()
    if (!win) return { canceled: true }
    const result = await dialog.showOpenDialog(win, {
      properties: ['openDirectory'],
      title: '选择项目文件夹'
    })
    if (result.canceled || result.filePaths.length === 0) {
      return { canceled: true }
    }
    return { canceled: false, path: result.filePaths[0] }
  })

  ipcMain.handle('open-external', async (_event, url: string) => {
    await shell.openExternal(url)
  })
}
