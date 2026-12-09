import type { GitOutput } from "#/git/types"

type Props = {
  args: ReadonlyArray<string>
  output: GitOutput
}

/** git コマンドが思わぬ理由で失敗したことを表す */
export class GitError extends Error {
  constructor(readonly props: Props) {
    super(
      `git ${props.args.join(" ")} が失敗した (${props.output.exitCode}): ${props.output.stderr.trim()}`,
    )
    this.name = "GitError"
    Object.freeze(this)
  }
}
