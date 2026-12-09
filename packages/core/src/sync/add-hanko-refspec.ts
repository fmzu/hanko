import { gitText } from "#/git/git-text"
import { checkRemote } from "#/sync/check-remote"
import { hasHankoRefspec } from "#/sync/has-hanko-refspec"
import { hankoRefspec } from "#/sync/hanko-refspec"

type Props = {
  cwd: string
  remote: string
}

/** いつもの `git fetch` でも hanko の記録が届くように、remote に refspec を足す。すでにあれば何もしない */
export async function addHankoRefspec(props: Props): Promise<true | Error> {
  const checked = await checkRemote(props)

  if (checked instanceof Error) {
    return checked
  }

  const exists = await hasHankoRefspec(props)

  if (exists instanceof Error) {
    return exists
  }

  if (exists) {
    return true
  }

  const added = await gitText({
    cwd: props.cwd,
    args: ["config", "--add", `remote.${props.remote}.fetch`, hankoRefspec(props.remote)],
    input: null,
  })

  return added instanceof Error ? added : true
}
