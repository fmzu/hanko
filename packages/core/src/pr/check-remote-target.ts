import { checkHasChanges } from "#/pr/check-has-changes"
import type { PrRequest } from "#/pr/types"
import { fetchBranch } from "#/sync/fetch-branch"
import { hasRemoteBranch } from "#/sync/has-remote-branch"

/**
 * 置き場に聞いて確かめること。入れ先が置き場にあるか、入れ先の今の先頭を受け取ってから、
 * 元のブランチに入れ先へまだ入っていない変更があるか（古い入れ先で判定しないため）。
 */
export async function checkRemoteTarget(props: PrRequest): Promise<true | Error> {
  const target = { cwd: props.cwd, remote: props.remote, branch: props.targetBranch }
  const hasTarget = await hasRemoteBranch(target)

  if (hasTarget instanceof Error) {
    return hasTarget
  }

  if (!hasTarget) {
    return new Error(`入れ先のブランチが置き場に無い: ${props.targetBranch}`)
  }

  const fetched = await fetchBranch(target)

  if (fetched instanceof Error) {
    return new Error(`入れ先のブランチを受け取れない: ${fetched.message}`)
  }

  return checkHasChanges(props)
}
