import { openPr } from "@hanko/core/pr/open-pr"
import { getShortId } from "@/get-short-id"
import { preparePr } from "@/prepare-pr"
import { sendAndReport } from "@/send-and-report"
import { toFailure } from "@/output/to-failure"
import { readDuplicateWarnings } from "@/read-duplicate-warnings"
import { toPrCreatedView } from "@/output/to-pr-created-view"
import type { CliInput, CliResult } from "@/types"

/** `hanko pr create --title <題> [--body …] [--source <元>] [--target <入れ先>] [--issue <ID>]` */
export async function prCreateCommand(input: CliInput): Promise<CliResult> {
  const prepared = await preparePr(input)

  if (prepared instanceof Error) {
    return toFailure(input.options, prepared)
  }

  const duplicates = await readDuplicateWarnings({ ...prepared, cwd: input.cwd })
  const prId = await openPr({ ...prepared, cwd: input.cwd })

  if (prId instanceof Error) {
    return toFailure(input.options, prId)
  }

  const shortId = await getShortId({ cwd: input.cwd, folder: "prs", id: prId })
  const view = toPrCreatedView({ prId, shortId, pr: prepared })

  return sendAndReport(input, {
    ...view,
    warnings: [...prepared.warnings, ...duplicates],
  })
}
