import { getCommit } from "#/git/get-commit"
import { isAncestor } from "#/git/is-ancestor"

type Props = {
  cwd: string
  remote: string
  sourceBranch: string
  targetBranch: string
}

/**
 * 元のブランチに、入れ先にまだ入っていない変更があるか確かめる。無ければ Error
 * （そのまま出すと、serve がすぐに「外でマージ済み」にしてしまうため）。
 * 入れ先は受け取り済みのもの（refs/remotes）で見るので、呼ぶ前に受け取っておく（checkRemoteTarget）。手元に無ければ確かめずに通す。
 */
export async function checkHasChanges(props: Props): Promise<true | Error> {
  const sourceSha = await getCommit({
    cwd: props.cwd,
    revision: `refs/heads/${props.sourceBranch}`,
  })
  const targetSha = await getCommit({
    cwd: props.cwd,
    revision: `refs/remotes/${props.remote}/${props.targetBranch}`,
  })

  if (sourceSha instanceof Error || targetSha instanceof Error) {
    return true
  }

  const merged = await isAncestor({ cwd: props.cwd, ancestor: sourceSha, descendant: targetSha })

  if (merged === true) {
    return new Error(
      `${props.sourceBranch} の変更はもう ${props.targetBranch} に入っている（入れるものが無い）`,
    )
  }

  return true
}
