import { readRemoteHeadBranch } from "#/sync/read-remote-head-branch"
import { readTrackedDefaultBranch } from "#/sync/read-tracked-default-branch"

type Props = {
  cwd: string
  remote: string
}

/**
 * 置き場の既定のブランチ。手元が覚えていればそれを、覚えていなければ置き場に聞く。
 * 空の置き場を clone したときや `git remote add` で足したときは、手元が覚えていない。
 * 分からなければ null、置き場に届かなければ Error。
 */
export async function getRemoteDefaultBranch(props: Props): Promise<string | null | Error> {
  const tracked = await readTrackedDefaultBranch(props)

  if (tracked !== null) {
    return tracked
  }

  return readRemoteHeadBranch(props)
}
