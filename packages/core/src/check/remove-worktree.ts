import { rm } from "node:fs/promises"
import { gitText } from "#/git/git-text"

/**
 * 一時 worktree を消す。git が消せなかったとき（作る途中で失敗した、ロックされている）もフォルダは消し、
 * そのあと prune で記録を片付ける（前に serve を途中で止めて残ったものもここで消える）。失敗は無視する。
 */
export async function removeWorktree(cwd: string, directory: string): Promise<void> {
  await gitText({ cwd, args: ["worktree", "remove", "--force", "--", directory], input: null })
  await rm(directory, { recursive: true, force: true })
  await gitText({ cwd, args: ["worktree", "prune"], input: null })
}
