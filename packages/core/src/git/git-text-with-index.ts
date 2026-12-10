import { GitError } from "#/git/git-error"
import { spawnGitWithEnv } from "#/git/spawn-git-with-env"

type Props = {
  cwd: string
  args: ReadonlyArray<string>
  input: string | null
  /** 使う index のファイル。作業中の index を書きかえないように、一時のものを渡す */
  indexFile: string
}

/** 一時の index を使って git を呼び、成功なら標準出力、失敗なら GitError を返す（前後の空白は残す。-z の出力を壊さないため） */
export async function gitTextWithIndex(props: Props): Promise<string | GitError> {
  const output = await spawnGitWithEnv(props, { GIT_INDEX_FILE: props.indexFile }).catch(
    (error) => ({ exitCode: -1, stdout: "", stderr: `git を起動できない: ${String(error)}` }),
  )

  if (output.exitCode !== 0) {
    return new GitError({ args: props.args, output })
  }

  return output.stdout
}
