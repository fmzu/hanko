import { runGit } from "#/git/run-git"
import { GitError } from "#/git/git-error"
import { parsePushPorcelain } from "#/sync/parse-push-porcelain"
import type { RejectedRef } from "#/sync/types"

type Props = {
  cwd: string
  remote: string
}

/**
 * 手元の hanko の記録を1回だけ置き場へ送り、断られた ref を返す（強制はしない）。
 * 置き場に届かないなど、ref ごとの結果が無い失敗は GitError。
 */
export async function pushOnce(props: Props): Promise<ReadonlyArray<RejectedRef> | GitError> {
  const args = ["push", "--porcelain", "--", props.remote, "refs/hanko/*:refs/hanko/*"]
  const output = await runGit({ cwd: props.cwd, args, input: null })
  const rejected = parsePushPorcelain(output.stdout)

  if (output.exitCode !== 0 && rejected.length === 0) {
    return new GitError({ args, output })
  }

  return rejected
}
