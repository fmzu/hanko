import { gitText } from "#/git/git-text"
import { readRepos } from "#/registry/read-repos"
import { writeRepos } from "#/registry/write-repos"

type Props = {
  file: string
  directory: string
}

/**
 * リポジトリを登録する（git の一番上のフォルダで覚える。同じものは重ねない）。登録したパスを返す。git のリポジトリでない・一覧を読めない・書けなければ Error。
 * 一覧を読んでから書くまでの間に別の登録が入ると消えるので、同時に呼ぶ側（serve）は順番待ちの中で呼ぶ
 */
export async function addRepo(props: Props): Promise<string | Error> {
  const top = await gitText({
    cwd: props.directory,
    args: ["rev-parse", "--show-toplevel"],
    input: null,
  })

  if (top instanceof Error) {
    return new Error(`git のリポジトリではない: ${props.directory}`)
  }

  const repos = await readRepos(props.file)

  if (repos instanceof Error) {
    return repos
  }

  if (repos.includes(top)) {
    return top
  }

  const written = await writeRepos(props.file, [...repos, top])

  return written instanceof Error ? written : top
}
