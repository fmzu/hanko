import { closePr } from "@hanko/core/pr/close-pr"
import { resolveEntityWrite } from "@/resolve-entity-write"
import { sendAndReport } from "@/send-and-report"
import { toFailure } from "@/output/to-failure"
import type { CliInput, CliResult } from "@/types"

/** `hanko pr close <ID>`。マージせずにやめる */
export async function prCloseCommand(input: CliInput): Promise<CliResult> {
  const target = await resolveEntityWrite(input, "prs")

  if (target instanceof Error) {
    return toFailure(input.options, target)
  }

  const event = await closePr({ cwd: input.cwd, prId: target.id, author: target.author })

  if (event instanceof Error) {
    return toFailure(input.options, event)
  }

  return sendAndReport(input, {
    data: { prId: target.id, eventId: event.id },
    text: "PR を閉じた",
    warnings: target.warnings,
  })
}
