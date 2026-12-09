import { listIssues } from "@hanko/core/issue/list-issues"
import { pullBeforeRead } from "@hanko/core/sync/pull-before-read"
import { formatIssueLine } from "@/output/format-issue-line"
import { toFailure } from "@/output/to-failure"
import { toSkippedWarnings } from "@/output/to-skipped-warnings"
import { toSuccess } from "@/output/to-success"
import { toShownIssues } from "@/to-shown-issues"
import type { CliInput, CliResult } from "@/types"

/** `hanko issue list [--all]`。開いている Issue を（--all で閉じたものも） */
export async function issueListCommand(input: CliInput): Promise<CliResult> {
  const pullWarning = await pullBeforeRead(input.cwd)
  const listed = await listIssues(input.cwd)

  if (listed instanceof Error) {
    return toFailure(input.options, listed)
  }

  const shown = toShownIssues(listed, input.options.all)
  const lines = shown.issues.map((issue) => formatIssueLine(issue, issue.shortId))
  const emptyListMessage = input.options.all
    ? "Issue は無い"
    : "開いている Issue は無い（--all で閉じたものも出す）"

  return toSuccess(input.options, {
    data: { issues: shown.issues },
    text: lines.length === 0 ? emptyListMessage : lines.join("\n"),
    warnings: [
      ...(pullWarning === null ? [] : [pullWarning]),
      ...shown.failures,
      ...toSkippedWarnings("Issue", shown.issues),
    ],
  })
}
