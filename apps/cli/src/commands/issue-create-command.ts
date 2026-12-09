import { createIssue } from "@hanko/core/issue/create-issue"
import { getShortId } from "@/get-short-id"
import { readTitledDraft } from "@/read-titled-draft"
import { sendAndReport } from "@/send-and-report"
import { toFailure } from "@/output/to-failure"
import { toSafeText } from "@/output/to-safe-text"
import type { CliInput, CliResult } from "@/types"

/** `hanko issue create --title <題> [--body <本文> | --body-file <ファイル|->]` */
export async function issueCreateCommand(input: CliInput): Promise<CliResult> {
  const draft = await readTitledDraft(input)

  if (draft instanceof Error) {
    return toFailure(input.options, draft)
  }

  const issueId = await createIssue({
    cwd: input.cwd,
    author: draft.author,
    title: draft.title,
    body: draft.body,
  })

  if (issueId instanceof Error) {
    return toFailure(input.options, issueId)
  }

  const shortId = await getShortId({ cwd: input.cwd, folder: "issues", id: issueId })

  return sendAndReport(input, {
    data: { id: issueId, shortId },
    text: `Issue を作った: ${shortId} ${toSafeText(draft.title)}`,
    warnings: [],
  })
}
