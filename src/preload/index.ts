import { contextBridge, ipcRenderer } from 'electron'

contextBridge.exposeInMainWorld('api', {
  getProjects: () => ipcRenderer.invoke('get-projects'),
  getSessions: (encodedPath: string) => ipcRenderer.invoke('get-sessions', encodedPath),
  resumeSession: (projectPath: string, sessionId: string) =>
    ipcRenderer.invoke('resume-session', projectPath, sessionId),
  newSession: (projectPath: string) =>
    ipcRenderer.invoke('new-session', projectPath),
  selectFolder: () =>
    ipcRenderer.invoke('select-folder')
})
