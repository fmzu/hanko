import { checkGitVersion } from "#/sync/check-git-version"
import { addHankoRefspec } from "#/sync/add-hanko-refspec"

type Props = {
  cwd: string
  remote: string
}

/** hanko を使えるようにリポジトリを準備する（git の版を確かめ、refspec を足す）。何度呼んでもよい */
export async function initSync(props: Props): Promise<true | Error> {
  const checked = await checkGitVersion(props.cwd)

  if (checked instanceof Error) {
    return checked
  }

  return addHankoRefspec(props)
}
