import { resolve } from "node:path"
import { gitText } from "#/git/git-text"

/**
 * プロセスをまたいだ鍵のファイル（`<.git>/hanko/merge.lock`）。worktree の中から呼ばれても同じ場所になるように、
 * `--git-common-dir`（すべての worktree が共有する .git）を使う。同期しない。
 */
export async function getProcessLockPath(cwd: string): Promise<string | Error> {
  const gitDir = await gitText({ cwd, args: ["rev-parse", "--git-common-dir"], input: null })

  if (gitDir instanceof Error) {
    return gitDir
  }

  return resolve(cwd, gitDir, "hanko", "merge.lock")
}
