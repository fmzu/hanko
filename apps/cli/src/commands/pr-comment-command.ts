import { commentPr } from "@hanko/core/pr/comment-pr"
import { readRequiredBody } from "@/read-required-body"
import { resolveEntityWrite } from "@/resolve-entity-write"
import { sendAndReport } from "@/send-and-report"
import { toFailure } from "@/output/to-failure"
import type { CliInput, CliResult } from "@/types"

/** `hanko pr comment <ID> (--body <本文> | --body-file <ファイル|->)`。本文を先に確かめてから置き場とやりとりする */
export async function prCommentCommand(input: CliInput): Promise<CliResult> {
  const body = await readRequiredBody(input)

  if (body instanceof Error) {
    return toFailure(input.options, body)
  }

  const target = await resolveEntityWrite(input, "prs")

  if (target instanceof Error) {
    return toFailure(input.options, target)
  }

  const event = await commentPr({ cwd: input.cwd, prId: target.id, author: target.author, body })

  if (event instanceof Error) {
    return toFailure(input.options, event)
  }

  return sendAndReport(input, {
    data: { prId: target.id, eventId: event.id },
    text: "コメントを書いた",
    warnings: target.warnings,
  })
}
