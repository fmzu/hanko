import { checkRemoteTarget } from "#/pr/check-remote-target"
import { checkRemote } from "#/sync/check-remote"
import { checkPrBranches } from "#/pr/check-pr-branches"
import { checkLinkedIssue } from "#/pr/check-linked-issue"
import type { PrRequest } from "#/pr/types"

/**
 * PR を出す前に確かめられることを全部確かめる（題・remote・ブランチの名前・紐づく Issue・入れるものがあるか・入れ先が置き場にあるか）。
 * 手元で分かることを先に確かめ、置き場に聞くのは最後にする。
 */
export async function checkPrRequest(props: PrRequest): Promise<true | Error> {
  const titled = props.title === "" ? new Error("PR の題を指定してください") : true
  const checks = [
    titled,
    await checkRemote(props),
    await checkPrBranches(props),
    await checkLinkedIssue(props.cwd, props.issueId),
  ]
  const failed = checks.find((checked) => checked instanceof Error)

  if (failed instanceof Error) {
    return failed
  }

  return checkRemoteTarget(props)
}
