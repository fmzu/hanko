import { publishBranch } from "#/sync/publish-branch"
import { checkPrRequest } from "#/pr/check-pr-request"
import { createPr } from "#/pr/create-pr"
import { toPrCreatedPayload } from "#/pr/to-pr-created-payload"
import type { PrRequest } from "#/pr/types"

/**
 * PR を出す。確かめられることを先に全部確かめ、元のブランチを置き場へ送ってから PR を記録する
 * （置き場に元のブランチが無いと、serve が確認を流せないため。届かなければ PR は作らない）。
 * 送った先頭のコミットを head として記録するので、送ったものと記録がずれない。
 */
export async function openPr(props: PrRequest): Promise<string | Error> {
  const checked = await checkPrRequest(props)

  if (checked instanceof Error) {
    return checked
  }

  const headSha = await publishBranch({
    cwd: props.cwd,
    remote: props.remote,
    branch: props.sourceBranch,
  })

  if (headSha instanceof Error) {
    return headSha
  }

  return createPr({
    cwd: props.cwd,
    author: props.author,
    payload: toPrCreatedPayload(props, headSha),
  })
}
