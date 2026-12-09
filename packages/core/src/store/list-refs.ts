import { gitText } from "#/git/git-text"
import type { GitError } from "#/git/git-error"

type Props = {
  cwd: string
  prefix: string
}

/** prefix で始まる ref と、それが指すコミットの一覧（ref の名前 → コミット） */
export async function listRefs(props: Props): Promise<ReadonlyMap<string, string> | GitError> {
  const output = await gitText({
    cwd: props.cwd,
    args: ["for-each-ref", "--format=%(refname)%00%(objectname)", props.prefix],
    input: null,
  })

  if (typeof output !== "string") {
    return output
  }

  const lines = output.split("\n").filter((line) => line !== "")

  return new Map(
    lines.map((line) => [
      line.slice(0, line.indexOf("\x00")),
      line.slice(line.indexOf("\x00") + 1),
    ]),
  )
}
