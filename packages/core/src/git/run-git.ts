import type { GitOutput } from "#/git/types"
import { spawnGit } from "#/git/spawn-git"

type Props = {
  cwd: string
  args: ReadonlyArray<string>
  input: string | null
}

/**
 * git コマンドを呼ぶ。失敗しても例外にせず、終了コードと出力をそのまま返す（判断は呼ぶ側でする）。
 * フォルダが無い・git が入っていないなどで起動できないときは、終了コード -1 として返す。
 */
export async function runGit(props: Props): Promise<GitOutput> {
  try {
    return await spawnGit(props)
  } catch (error) {
    return { exitCode: -1, stdout: "", stderr: `git を起動できない: ${String(error)}` }
  }
}
