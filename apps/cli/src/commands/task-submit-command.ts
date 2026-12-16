import { readTaskBranch } from "@/read-task-branch"
import { readTaskPr } from "@/read-task-pr"
import { submitTaskPr } from "@/submit-task-pr"
import { submitTaskUpdate } from "@/submit-task-update"
import { toFailure } from "@/output/to-failure"
import type { CliInput, CliResult } from "@/types"

/**
 * `hanko task submit [--title <題>] [--body <本文> | --body-file <ファイル|->]`（worktree の中で打つ）
 * 開いている PR が無ければ PR を出し、あれば元のブランチを置き場へ送るだけにする。
 */
export async function taskSubmitCommand(input: CliInput): Promise<CliResult> {
  const task = await readTaskBranch(input.cwd)

  if (task instanceof Error) {
    return toFailure(input.options, task)
  }

  const state = await readTaskPr({ cwd: input.cwd, ...task })

  if (state instanceof Error) {
    return toFailure(input.options, state)
  }

  if (state.pr !== null) {
    return submitTaskUpdate(input, { ...state, pr: state.pr })
  }

  return submitTaskPr(input, { ...task, ...state })
}
