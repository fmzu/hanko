import { mkdir, writeFile } from "node:fs/promises"
import { dirname, join } from "node:path"
import { gitText } from "#/git/git-text"

/** テスト用に、ファイルを書いてコミットし、そのコミットの SHA を返す（パス → 中身） */
export async function commitFiles(cwd: string, files: Record<string, string>): Promise<string> {
  for (const entry of Object.entries(files)) {
    await mkdir(dirname(join(cwd, entry[0])), { recursive: true })
    await writeFile(join(cwd, entry[0]), entry[1])
  }

  await gitText({ cwd, args: ["add", "--all"], input: null })
  await gitText({ cwd, args: ["commit", "--quiet", "--allow-empty", "-m", "変更"], input: null })

  return String(await gitText({ cwd, args: ["rev-parse", "HEAD"], input: null }))
}
