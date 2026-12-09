import { closeIssue } from "@hanko/core/issue/close-issue"
import { resolveEntityWrite } from "@/resolve-entity-write"
import { sendAndReport } from "@/send-and-report"
import { toFailure } from "@/output/to-failure"
import type { CliInput, CliResult } from "@/types"

/** `hanko issue close <ID>` */
export async function issueCloseCommand(input: CliInput): Promise<CliResult> {
  const target = await resolveEntityWrite(input, "issues")

  if (target instanceof Error) {
    return toFailure(input.options, target)
  }

  const event = await closeIssue({ cwd: input.cwd, issueId: target.id, author: target.author })

  if (event instanceof Error) {
    return toFailure(input.options, event)
  }

  return sendAndReport(input, {
    data: { issueId: target.id, eventId: event.id },
    text: "Issue を閉じた",
    warnings: target.warnings,
  })
}
