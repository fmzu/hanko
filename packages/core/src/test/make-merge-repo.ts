import { gitText } from "#/git/git-text"
import type { Pr } from "#/pr/types"
import { serveOnce } from "#/serve/serve-once"
import { cloneTemp } from "#/test/clone-temp"
import { commitFiles } from "#/test/commit-files"
import { makeTempRemote } from "#/test/make-temp-remote"
import { openBranchPr } from "#/test/open-branch-pr"

type Props = {
  /** test の確認として流す JavaScript（bun -e）。終了コード 0 で合格 */
  testScript: string
  /** main に最初から置くファイル */
  mainFiles: Record<string, string>
  /** ブランチの名前 → そのブランチで書くファイル。ブランチごとに main から PR を出す */
  branches: Record<string, Record<string, string>>
}

/**
 * テスト用に、確認の設定のある main と、そこから分けたブランチごとの PR を作り、serve を1回回して確認を流しておく
 * （マージを試せる状態）。ブランチの名前 → PR を返す。
 */
export async function makeMergeRepo(
  props: Props,
): Promise<{ cwd: string; remotePath: string; prs: Map<string, Pr> }> {
  const remotePath = await makeTempRemote()
  const cwd = await cloneTemp(remotePath, "a@example.com")
  const check = { name: "test", kind: "test", command: [process.execPath, "-e", props.testScript] }
  const prs = new Map<string, Pr>()

  await gitText({ cwd, args: ["switch", "--quiet", "-c", "main"], input: null })
  await commitFiles(cwd, {
    ...props.mainFiles,
    ".hanko/checks.json": JSON.stringify({ checks: [check] }),
  })
  await gitText({ cwd, args: ["push", "--quiet", "origin", "main"], input: null })

  for (const branch of Object.entries(props.branches)) {
    prs.set(branch[0], await openBranchPr(cwd, branch[0], branch[1]))
  }

  await serveOnce({ cwd, remote: "origin", author: { name: "serve", email: "serve@example.com" } })

  return { cwd, remotePath, prs }
}
