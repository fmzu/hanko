import { gitText } from "#/git/git-text"
import { listRefs } from "#/store/list-refs"
import { checkRemote } from "#/sync/check-remote"
import { hankoRefspec } from "#/sync/hanko-refspec"
import { trackingPrefix } from "#/sync/tracking-prefix"

type Props = {
  cwd: string
  remote: string
}

/**
 * 置き場の hanko の記録を受け取り用の ref に受け取り、その一覧を返す。
 * refspec を毎回はっきり渡すので、init していないリポジトリでも受け取れる。
 */
export async function fetchHanko(props: Props): Promise<ReadonlyMap<string, string> | Error> {
  const checked = await checkRemote(props)

  if (checked instanceof Error) {
    return checked
  }

  const fetched = await gitText({
    cwd: props.cwd,
    args: ["fetch", "--quiet", "--", props.remote, hankoRefspec(props.remote)],
    input: null,
  })

  if (fetched instanceof Error) {
    return fetched
  }

  return listRefs({ cwd: props.cwd, prefix: trackingPrefix(props.remote) })
}
