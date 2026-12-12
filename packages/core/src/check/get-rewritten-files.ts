import { gitText } from "#/git/git-text"

type Props = {
  cwd: string
  baseSha: string
  headSha: string
}

/**
 * 入れ先と分かれたところから head までに、もとからあったのに書きかえた・消したファイルの一覧（足しただけのファイルは入れない）。
 * 名前の変更は、元の名前を消したものとして数える。
 */
export async function getRewrittenFiles(props: Props): Promise<ReadonlyArray<string> | Error> {
  const output = await gitText({
    cwd: props.cwd,
    args: [
      "diff",
      "--name-only",
      "-z",
      "--no-renames",
      "--diff-filter=MDT",
      `${props.baseSha}...${props.headSha}`,
      "--",
    ],
    input: null,
  })

  if (output instanceof Error) {
    return output
  }

  return output.split("\0").filter((path) => path !== "")
}
