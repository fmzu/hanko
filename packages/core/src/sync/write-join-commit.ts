import { gitText } from "#/git/git-text"
import type { GitError } from "#/git/git-error"

type Props = {
  cwd: string
  local: string
  remote: string
}

/**
 * 分かれた2つの記録をつなぐコミットを作る。中身（出来事・ファイル）は持たず、親を2つ持つだけ。
 * 出来事は読むときに両方の枝から集めて並べ直すので、ここで中身を合わせる必要はない。
 */
export async function writeJoinCommit(props: Props): Promise<string | GitError> {
  const tree = await gitText({ cwd: props.cwd, args: ["mktree"], input: "" })

  if (typeof tree !== "string") {
    return tree
  }

  const args = [
    "-c",
    "i18n.commitEncoding=UTF-8",
    "commit-tree",
    tree,
    "-p",
    props.local,
    "-p",
    props.remote,
  ]

  return gitText({ cwd: props.cwd, args, input: "hanko: join\n" })
}
