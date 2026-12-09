import { getIssue } from "@hanko/core/issue/get-issue"
import { formatIssueDetail } from "@/output/format-issue-detail"
import { resolveEntityArgument } from "@/resolve-entity-argument"
import { toFailure } from "@/output/to-failure"
import { toSkippedWarnings } from "@/output/to-skipped-warnings"
import { toSuccess } from "@/output/to-success"
import type { CliInput, CliResult } from "@/types"

/** `hanko issue show <ID>` */
export async function issueShowCommand(input: CliInput): Promise<CliResult> {
  const resolved = await resolveEntityArgument(input, "issues")

  if (resolved instanceof Error) {
    return toFailure(input.options, resolved)
  }

  const issue =
    (await getIssue({ cwd: input.cwd, issueId: resolved.id })) ??
    new Error(`Issue が見つからない: ${resolved.id}`)

  if (issue instanceof Error) {
    return toFailure(input.options, issue)
  }

  return toSuccess(input.options, {
    data: { issue },
    text: formatIssueDetail(issue),
    warnings: [...resolved.warnings, ...toSkippedWarnings("Issue", [issue])],
  })
}
