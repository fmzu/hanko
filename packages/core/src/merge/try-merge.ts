import { GitError } from "#/git/git-error"
import { runGit } from "#/git/run-git"
import type { MergeTrial } from "#/merge/types"

type Props = {
  cwd: string
  targetSha: string
  headSha: string
}

/**
 * 入れ先と head を、作業中のフォルダに触らずに合わせてみる（`merge-tree --write-tree`。bare でも動く）。
 * 終了コード 0 なら合わせた木、1 なら衝突したファイルの一覧。無いコミット・共通の祖先が無いなどは GitError。
 */
export async function tryMerge(props: Props): Promise<MergeTrial | GitError> {
  const args = [
    "merge-tree",
    "--write-tree",
    "--name-only",
    "--no-messages",
    props.targetSha,
    props.headSha,
  ]
  const output = await runGit({ cwd: props.cwd, args, input: null })
  const lines = output.stdout.split("\n").filter((line) => line !== "")
  // 合わせられたときも衝突したときも、1行目は木の ID。無いコミットなども終了コード 1 になるので、1行目で見分ける
  const tree = /^(?:[0-9a-f]{40}|[0-9a-f]{64})$/.test(String(lines[0])) ? String(lines[0]) : null

  if (tree !== null && output.exitCode === 0) {
    return { conflict: false, tree }
  }

  if (tree !== null && output.exitCode === 1) {
    return { conflict: true, files: lines.slice(1) }
  }

  return new GitError({ args, output })
}
