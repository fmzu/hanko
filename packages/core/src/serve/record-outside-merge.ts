import type { Author } from "#/event/types"
import { closeLinkedIssue } from "#/issue/close-linked-issue"
import { recordMerge } from "#/pr/record-merge"
import type { Pr } from "#/pr/types"
import { toOutsideMerged } from "#/serve/to-outside-merged"
import { toServedError } from "#/serve/to-served-error"
import type { ServedPr } from "#/serve/types"

type Props = {
  cwd: string
  author: Author
  pr: Pr
}

/**
 * 外でマージされた PR をマージ済みにして、紐づく Issue を閉じる。マージを記録できなければ Issue は閉じない
 * （PR は開いたまま Issue だけ閉じた、という食い違いを作らないため）。Issue を閉じ損ねたら、次の見回りでやり直す。
 */
export async function recordOutsideMerge(props: Props, mergedSha: string): Promise<ServedPr> {
  const recorded = await recordMerge({
    cwd: props.cwd,
    author: props.author,
    prId: props.pr.id,
    targetSha: mergedSha,
    outside: true,
  })

  if (recorded instanceof Error) {
    return toServedError(props.pr.id, null, `外でのマージを記録できない: ${recorded.message}`)
  }

  const closed = await closeLinkedIssue({
    cwd: props.cwd,
    author: props.author,
    issueId: props.pr.issueId,
  })

  return toOutsideMerged(props.pr.id, closed)
}
