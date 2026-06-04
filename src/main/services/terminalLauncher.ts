import { exec } from 'child_process'

export async function launchResumeSession(
  projectPath: string,
  sessionId: string,
  terminalType: string
): Promise<void> {
  const command = `claude --resume ${sessionId}`
  await launchTerminal(projectPath, command, terminalType)
}

export async function launchNewSession(
  projectPath: string,
  terminalType: string
): Promise<void> {
  const command = 'claude'
  await launchTerminal(projectPath, command, terminalType)
}

function launchTerminal(
  cwd: string,
  command: string,
  terminalType: string
): Promise<void> {
  return new Promise((resolve, reject) => {
    let execCommand: string

    switch (terminalType) {
      case 'powershell':
        execCommand = `start powershell -NoExit -Command "cd '${cwd}'; ${command}"`
        break
      case 'windows-terminal':
        execCommand = `wt -d "${cwd}" powershell -NoExit -Command "${command}"`
        break
      case 'cmd':
      default:
        execCommand = `start cmd /k "cd /d "${cwd}" && ${command}"`
        break
    }

    exec(execCommand, (error) => {
      if (error) {
        reject(error)
      } else {
        resolve()
      }
    })
  })
}
