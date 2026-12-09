import { resolve } from "node:path"
import { gitText } from "#/git/git-text"

/**
 * 確認の結果を置く場所（`<.git>/hanko/checks`）。worktree の中から呼ばれても同じ場所になるように、
 * `--git-common-dir`（すべての worktree が共有する .git）を使う。同期しない。
 */
export async function getChecksDir(cwd: string): Promise<string | Error> {
  const gitDir = await gitText({ cwd, args: ["rev-parse", "--git-common-dir"], input: null })

  if (gitDir instanceof Error) {
    return gitDir
  }

  return resolve(cwd, gitDir, "hanko", "checks")
}
