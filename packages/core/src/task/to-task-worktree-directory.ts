import { basename, dirname, join } from "node:path"

type Props = {
  mainDirectory: string
  shortId: string
}

/**
 * task の worktree を置く場所。元のリポジトリの隣の `<フォルダ名>.worktrees/<Issue の短い ID>`
 * （リポジトリの中に置くと、エディタや検索に2重に出るため）。
 */
export function toTaskWorktreeDirectory(props: Props): string {
  return join(
    dirname(props.mainDirectory),
    `${basename(props.mainDirectory)}.worktrees`,
    props.shortId,
  )
}
