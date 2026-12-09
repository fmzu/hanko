import { getPr } from "@hanko/core/pr/get-pr"
import { getPrDiff } from "@hanko/core/pr/get-pr-diff"
import { getSyncRemote } from "@hanko/core/sync/get-sync-remote"
import { readChangedGenerated } from "#/read-changed-generated"

type Props = {
  cwd: string
  prId: string
}

/**
 * PR の差分（受け取り済みの入れ先と分かれたところから、記録された head まで）と、
 * 入れ先の `.gitattributes` で自動で作られる（linguist-generated）と書かれたファイル。比べる先は画面から受け取らず、PR の記録から決める
 */
export async function readPrDiff(
  props: Props,
): Promise<{ diff: string; generated: Record<string, boolean> } | Error> {
  const pr = (await getPr(props)) ?? new Error(`PR が見つからない: ${props.prId}`)

  if (pr instanceof Error) {
    return pr
  }

  const baseRef = `refs/remotes/${await getSyncRemote(props.cwd)}/${pr.targetBranch}`
  const diff = await getPrDiff({ cwd: props.cwd, baseRef, headSha: pr.headSha })

  if (diff instanceof Error) {
    return diff
  }

  return {
    diff,
    generated: await readChangedGenerated({ cwd: props.cwd, baseRef, headSha: pr.headSha }),
  }
}
