import { mkdtemp } from "node:fs/promises"
import { tmpdir } from "node:os"
import { join } from "node:path"
import { gitText } from "#/git/git-text"

/** テスト用に、一時フォルダへ置き場の役の bare リポジトリを作ってその場所を返す */
export async function makeTempRemote(): Promise<string> {
  const directory = await mkdtemp(join(tmpdir(), "hanko-remote-"))

  await gitText({ cwd: directory, args: ["init", "--quiet", "--bare"], input: null })

  return directory
}
