import { runGit } from "#/git/run-git"
import { getCommit } from "#/git/get-commit"
import { parsePushPorcelain } from "#/sync/parse-push-porcelain"

type Props = {
  cwd: string
  remote: string
  branch: string
}

/**
 * 手元のブランチを置き場へ送り（強制はしない）、送った先頭のコミットを返す。
 * 置き場に届かない・断られた（置き場の方が進んでいるなど）ときは Error。
 */
export async function publishBranch(props: Props): Promise<string | Error> {
  const head = await getCommit({ cwd: props.cwd, revision: `refs/heads/${props.branch}` })

  if (head instanceof Error) {
    return new Error(`手元にブランチが無い: ${props.branch}`)
  }

  const output = await runGit({
    cwd: props.cwd,
    args: ["push", "--porcelain", "--", props.remote, `${head}:refs/heads/${props.branch}`],
    input: null,
  })
  const rejected = parsePushPorcelain(output.stdout)[0]

  if (output.exitCode !== 0) {
    return new Error(
      `ブランチ ${props.branch} を置き場に送れない: ${rejected?.reason ?? output.stderr.trim()}`,
    )
  }

  return head
}
