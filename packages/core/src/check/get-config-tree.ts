import { GitError } from "#/git/git-error"
import { runGit } from "#/git/run-git"

type Props = {
  cwd: string
  targetSha: string
}

/**
 * 入れ先のコミットにある `.hanko/` フォルダの中身の ID（tree の SHA）。無ければ null。
 * 結果に覚えておき、入れ先の設定や、`.hanko/` に置いた確認用のスクリプトが変わったら流し直すのに使う。
 */
export async function getConfigTree(props: Props): Promise<string | null | GitError> {
  const args = ["rev-parse", "--verify", "--quiet", `${props.targetSha}:.hanko`]
  const output = await runGit({ cwd: props.cwd, args, input: null })

  if (output.exitCode === 1) {
    return null
  }

  if (output.exitCode !== 0) {
    return new GitError({ args, output })
  }

  return output.stdout.trim()
}
