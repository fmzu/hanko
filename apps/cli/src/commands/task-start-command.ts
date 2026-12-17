import { createIssue } from "@hanko/core/issue/create-issue"
import { createTaskWorktree } from "@hanko/core/task/create-task-worktree"
import { getShortId } from "@/get-short-id"
import { prepareTaskStart } from "@/prepare-task-start"
import { sendAndReport } from "@/send-and-report"
import { toFailure } from "@/output/to-failure"
import { toTaskStartedView } from "@/output/to-task-started-view"
import type { CliInput, CliResult } from "@/types"

/**
 * `hanko task start --title <題> [--body <本文> | --body-file <ファイル|->] [--target <入れ先>]`
 * Issue を立て、入れ先の今の先頭からブランチと worktree を作り、worktree の場所を出す。
 */
export async function taskStartCommand(input: CliInput): Promise<CliResult> {
  const prepared = await prepareTaskStart(input)

  if (prepared instanceof Error) {
    return toFailure(input.options, prepared)
  }

  const issueId = await createIssue({ ...prepared, cwd: input.cwd })

  if (issueId instanceof Error) {
    return toFailure(input.options, issueId)
  }

  const shortId = await getShortId({ cwd: input.cwd, folder: "issues", id: issueId })
  const task = await createTaskWorktree({
    cwd: input.cwd,
    shortId,
    issueId,
    target: prepared.targetBranch,
    base: prepared.base,
  })

  if (task instanceof Error) {
    const reason = `作業場所を作れなかった（Issue は作ってある: ${shortId} ${issueId}）: ${task.message}`

    return toFailure(input.options, new Error(reason))
  }

  const view = toTaskStartedView({ ...prepared, ...task, issueId, shortId })

  return sendAndReport(input, { ...view, warnings: prepared.warnings })
}
