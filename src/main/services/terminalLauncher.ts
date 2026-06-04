import { exec } from 'child_process'

export async function launchResumeSession(
  projectPath: string,
  sessionId: string
): Promise<void> {
  const command = `claude --resume ${sessionId}`
  await launchTerminal(projectPath, command)
}

export async function launchNewSession(
  projectPath: string
): Promise<void> {
  const command = 'claude'
  await launchTerminal(projectPath, command)
}

function launchTerminal(
  cwd: string,
  command: string
): Promise<void> {
  return new Promise((resolve, reject) => {
    const execCommand = `start "" wt -d "${cwd}" powershell -NoExit -Command "${command}"`

    exec(execCommand, { windowsHide: false }, (error: Error | null) => {
      if (error) {
        reject(error)
      } else {
        resolve()
      }
    })
  })
}
