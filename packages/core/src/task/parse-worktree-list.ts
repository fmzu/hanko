/** `git worktree list --porcelain -z` に出た worktree 1つ分。ブランチの上にいなければ branch は null */
export type Worktree = {
  directory: string
  branch: string | null
}

/**
 * `git worktree list --porcelain -z` の出力を worktree の並びにする（先頭が元のリポジトリ）。
 * 項目は NUL で終わり、worktree の区切りは空の項目。`branch refs/heads/<名前>` の行から名前を取り出す。
 */
export function parseWorktreeList(output: string): ReadonlyArray<Worktree> {
  const worktrees: Array<Worktree> = []

  for (const field of output.split("\0")) {
    if (field.startsWith("worktree ")) {
      worktrees.push({ directory: field.slice("worktree ".length), branch: null })
    }

    const last = worktrees.at(-1)

    if (last !== undefined && field.startsWith("branch refs/heads/")) {
      last.branch = field.slice("branch refs/heads/".length)
    }
  }

  return worktrees
}
