import { gitText } from "#/git/git-text"
import { isBranchName } from "#/git/is-branch-name"

type Props = {
  cwd: string
  remote: string
}

/**
 * 置き場に聞いて、置き場の HEAD が指すブランチの名前を返す。置き場に届かなければ Error。
 * HEAD がまだ無いブランチを指している（空の置き場に別の名前のブランチだけ送った）ときや、
 * 名前がブランチとして正しくないときは null。
 */
export async function readRemoteHeadBranch(props: Props): Promise<string | null | Error> {
  const output = await gitText({
    cwd: props.cwd,
    args: ["ls-remote", "--symref", "--", props.remote, "HEAD"],
    input: null,
  })

  if (output instanceof Error) {
    return output
  }

  const branch = /^ref: refs\/heads\/(\S+)\tHEAD$/m.exec(output)?.[1] ?? null

  if (branch === null || !isBranchName(branch)) {
    return null
  }

  return branch
}
