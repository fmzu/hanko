import { gitText } from "#/git/git-text"

type Props = {
  cwd: string
  directory: string
  commit: string
}

/** コミットを、ブランチに付けずに（detach で）directory へ worktree として出す */
export async function addWorktree(props: Props): Promise<string | Error> {
  return gitText({
    cwd: props.cwd,
    args: ["worktree", "add", "--quiet", "--detach", "--", props.directory, props.commit],
    input: null,
  })
}
