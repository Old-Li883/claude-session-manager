import { contextBridge, ipcRenderer } from 'electron'

contextBridge.exposeInMainWorld('api', {
  getProjects: () => ipcRenderer.invoke('get-projects'),
  getSessions: (encodedPath: string) => ipcRenderer.invoke('get-sessions', encodedPath),
  resumeSession: (projectPath: string, sessionId: string, terminalType: string) =>
    ipcRenderer.invoke('resume-session', projectPath, sessionId, terminalType),
  newSession: (projectPath: string, terminalType: string) =>
    ipcRenderer.invoke('new-session', projectPath, terminalType)
})
