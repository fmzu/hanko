import { commentIssue } from "@hanko/core/issue/comment-issue"
import { readRequiredBody } from "@/read-required-body"
import { resolveEntityWrite } from "@/resolve-entity-write"
import { sendAndReport } from "@/send-and-report"
import { toFailure } from "@/output/to-failure"
import type { CliInput, CliResult } from "@/types"

/** `hanko issue comment <ID> (--body <本文> | --body-file <ファイル|->)`。本文を先に確かめてから置き場とやりとりする */
export async function issueCommentCommand(input: CliInput): Promise<CliResult> {
  const body = await readRequiredBody(input)

  if (body instanceof Error) {
    return toFailure(input.options, body)
  }

  const target = await resolveEntityWrite(input, "issues")

  if (target instanceof Error) {
    return toFailure(input.options, target)
  }

  const comment = { cwd: input.cwd, issueId: target.id, author: target.author, body }
  const event = await commentIssue(comment)

  if (event instanceof Error) {
    return toFailure(input.options, event)
  }

  return sendAndReport(input, {
    data: { issueId: target.id, eventId: event.id },
    text: "コメントを書いた",
    warnings: target.warnings,
  })
}
