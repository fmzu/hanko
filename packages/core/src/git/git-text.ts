import { GitError } from "#/git/git-error"
import { runGit } from "#/git/run-git"

type Props = {
  cwd: string
  args: ReadonlyArray<string>
  input: string | null
}

/** git を呼び、成功なら標準出力の前後の空白を除いた文字列、失敗なら GitError を返す */
export async function gitText(props: Props): Promise<string | GitError> {
  const output = await runGit(props)

  if (output.exitCode !== 0) {
    return new GitError({ args: props.args, output })
  }

  return output.stdout.trim()
}
