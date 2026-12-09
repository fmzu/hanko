import { getPr } from "@hanko/core/pr/get-pr"
import { getPrDiff } from "@hanko/core/pr/get-pr-diff"
import { getSyncRemote } from "@hanko/core/sync/get-sync-remote"

type Props = {
  cwd: string
  prId: string
}

/** PR の差分（受け取り済みの入れ先と分かれたところから、記録された head まで）。比べる先は画面から受け取らず、PR の記録から決める */
export async function readPrDiff(props: Props): Promise<string | Error> {
  const pr = (await getPr(props)) ?? new Error(`PR が見つからない: ${props.prId}`)

  if (pr instanceof Error) {
    return pr
  }

  const remote = await getSyncRemote(props.cwd)

  return getPrDiff({
    cwd: props.cwd,
    baseRef: `refs/remotes/${remote}/${pr.targetBranch}`,
    headSha: pr.headSha,
  })
}
