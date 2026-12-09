import { gitText } from "#/git/git-text"

type Props = {
  cwd: string
  baseSha: string
  headSha: string
}

/** 入れ先と分かれたところから head までに変わったファイルの一覧（`base...head`。入れ先の側の変化は入れない） */
export async function getChangedFiles(props: Props): Promise<ReadonlyArray<string> | Error> {
  const output = await gitText({
    cwd: props.cwd,
    args: [
      "diff",
      "--name-only",
      "-z",
      "--no-renames",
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
