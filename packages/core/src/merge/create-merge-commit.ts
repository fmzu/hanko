import { gitText } from "#/git/git-text"

type Props = {
  cwd: string
  tree: string
  targetSha: string
  headSha: string
  message: string
}

/**
 * 合わせた木から、入れ先と head を親に持つマージのコミットを作る（作業中のフォルダにもブランチにも触らない）。
 * 書いた人は git の user.name・user.email（承認した人の PC の設定）。
 */
export async function createMergeCommit(props: Props): Promise<string | Error> {
  return gitText({
    cwd: props.cwd,
    args: [
      "commit-tree",
      props.tree,
      "-p",
      props.targetSha,
      "-p",
      props.headSha,
      "-m",
      props.message,
    ],
    input: null,
  })
}
