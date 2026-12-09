import type { Author } from "@hanko/core/event/types"
import { getSyncRemote } from "@hanko/core/sync/get-sync-remote"
import { pullBeforeRead } from "@hanko/core/sync/pull-before-read"
import { readTitledDraft } from "@/read-titled-draft"
import { resolvePrLinks } from "@/resolve-pr-links"
import type { CliInput } from "@/types"

type PreparedPr = {
  remote: string
  author: Author
  title: string
  body: string
  sourceBranch: string
  targetBranch: string
  issueId: string | null
  warnings: ReadonlyArray<string>
}

/**
 * `pr create` に要るものを集める。題・本文を先に確かめ、そのあと受け取ってから紐づく Issue を当てる
 * （別の PC で作られた Issue の短い ID でも `--issue` に使えるように）。
 */
export async function preparePr(input: CliInput): Promise<PreparedPr | Error> {
  const draft = await readTitledDraft(input)

  if (draft instanceof Error) {
    return draft
  }

  const remote = await getSyncRemote(input.cwd)
  const pullWarning = await pullBeforeRead(input.cwd)
  const links = await resolvePrLinks(input, remote)

  if (links instanceof Error) {
    return links
  }

  return {
    remote,
    author: draft.author,
    title: draft.title,
    body: draft.body,
    sourceBranch: links.sourceBranch,
    targetBranch: links.targetBranch,
    issueId: links.issueId,
    warnings: pullWarning === null ? [] : [pullWarning],
  }
}
