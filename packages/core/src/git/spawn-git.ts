import { spawnGitWithEnv } from "#/git/spawn-git-with-env"
import type { GitOutput } from "#/git/types"

type Props = {
  cwd: string
  args: ReadonlyArray<string>
  input: string | null
}

/**
 * git コマンドを、シェルを通さずに引数の配列で呼ぶ。
 * git が失敗しても終了コードと出力をそのまま返す。git を起動できないときは例外になる（runGit が受け止める）。
 */
export async function spawnGit(props: Props): Promise<GitOutput> {
  return spawnGitWithEnv(props, {})
}
