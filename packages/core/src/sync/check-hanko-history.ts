import { gitText } from "#/git/git-text"
import { isHankoCommitLine } from "#/sync/is-hanko-commit-line"

type Props = {
  cwd: string
  local: string | null
  remote: string
}

/**
 * 受け取った記録のうち、手元にまだ無いコミットが hanko の記録の形か確かめる。
 * コードの履歴を指す ref を取り込んで、Issue・PR の記録にコードの履歴を混ぜないため。
 */
export async function checkHankoHistory(props: Props): Promise<true | Error> {
  const emptyTree = await gitText({ cwd: props.cwd, args: ["mktree"], input: "" })

  if (emptyTree instanceof Error) {
    return emptyTree
  }

  const excludes = props.local === null ? [] : ["--not", props.local]
  const log = await gitText({
    cwd: props.cwd,
    args: ["log", "--format=%T %P", props.remote, ...excludes, "--"],
    input: null,
  })

  if (log instanceof Error) {
    return log
  }

  const lines = log.split("\n").filter((line) => line !== "")

  if (!lines.every((line) => isHankoCommitLine(line, emptyTree))) {
    return new Error(`hanko の記録の形をしていないコミットがある: ${props.remote}`)
  }

  return true
}
