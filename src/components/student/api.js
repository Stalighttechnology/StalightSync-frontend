import { executeCode as runRemoteCode } from '@/lib/api'

export const executeCode = async (language, sourceCode, stdin = "") => {
  const result = await runRemoteCode({
    language,
    code: sourceCode,
    input: stdin,
  })

  return {
    run: {
      stdout: result.stdout || "",
      stderr: result.stderr || "",
      exitCode: result.exitCode,
    },
  }
}
