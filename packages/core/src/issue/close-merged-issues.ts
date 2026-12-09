import type { Author } from "#/event/types"
import { closeLinkedIssue } from "#/issue/close-linked-issue"
import type { Pr } from "#/pr/types"

type Props = {
  cwd: string
  author: Author
  prs: ReadonlyArray<Pr>
}

/**
 * マージ済みの PR に紐づく Issue が開いたままなら閉じる。閉じられなかったら注意の文にする。
 * マージを記録したあとで閉じ損ねたとき・Issue をあとから受け取ったときに、見回りのたびにやり直すため。
 */
export async function closeMergedIssues(props: Props): Promise<ReadonlyArray<string>> {
  const warnings: Array<string> = []

  for (const pr of props.prs.filter((listed) => listed.state === "merged")) {
    const closed = await closeLinkedIssue({
      cwd: props.cwd,
      author: props.author,
      issueId: pr.issueId,
    })

    if (closed instanceof Error) {
      warnings.push(`マージ済みの PR ${pr.id} に紐づく Issue を閉じられない: ${closed.message}`)
    }
  }

  return warnings
}
