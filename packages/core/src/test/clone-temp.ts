import { mkdtemp } from "node:fs/promises"
import { tmpdir } from "node:os"
import { join } from "node:path"
import { gitText } from "#/git/git-text"

/** テスト用に、置き場を一時フォルダへ clone し、書いた人の名前とメールを設定してその場所を返す */
export async function cloneTemp(remotePath: string, email: string): Promise<string> {
  const directory = await mkdtemp(join(tmpdir(), "hanko-clone-"))

  await gitText({ cwd: directory, args: ["clone", "--quiet", remotePath, "."], input: null })
  await gitText({ cwd: directory, args: ["config", "user.name", email], input: null })
  await gitText({ cwd: directory, args: ["config", "user.email", email], input: null })

  return directory
}
