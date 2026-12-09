import { runGit } from "#/git/run-git"
import { GitError } from "#/git/git-error"
import { hankoRefspec } from "#/sync/hanko-refspec"

type Props = {
  cwd: string
  remote: string
}

/** remote の fetch の設定に、hanko の refspec がもうあるか */
export async function hasHankoRefspec(props: Props): Promise<boolean | GitError> {
  const args = ["config", "--get-all", `remote.${props.remote}.fetch`]
  const output = await runGit({ cwd: props.cwd, args, input: null })

  // 1 は「その設定が無い」。それ以外の失敗（設定ファイルが壊れているなど）は区別する
  if (output.exitCode !== 0 && output.exitCode !== 1) {
    return new GitError({ args, output })
  }

  return output.stdout.split("\n").includes(hankoRefspec(props.remote))
}
