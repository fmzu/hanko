import { gitText } from "#/git/git-text"
import { openPr } from "#/pr/open-pr"
import { getPr } from "#/pr/get-pr"
import { pushHanko } from "#/sync/push-hanko"
import type { Pr } from "#/pr/types"
import { cloneTemp } from "#/test/clone-temp"
import { commitFiles } from "#/test/commit-files"
import { makeTempRemote } from "#/test/make-temp-remote"

/**
 * テスト用に、確認の設定のある main と、そこから分けた feature の PR を作る。
 * 確認は「ok.txt があれば合格」。prFiles で feature に置くファイルを決める。PR の記録も置き場へ送っておく。
 */
export async function makeCheckedRepo(
  prFiles: Record<string, string>,
): Promise<{ cwd: string; remotePath: string; pr: Pr }> {
  const remotePath = await makeTempRemote()
  const cwd = await cloneTemp(remotePath, "a@example.com")
  const check = {
    name: "ok がある",
    kind: "test",
    command: [process.execPath, "-e", "process.exit(require('fs').existsSync('ok.txt') ? 0 : 1)"],
  }

  await gitText({ cwd, args: ["switch", "--quiet", "-c", "main"], input: null })
  await commitFiles(cwd, { ".hanko/checks.json": JSON.stringify({ checks: [check] }) })
  await gitText({ cwd, args: ["push", "--quiet", "origin", "main"], input: null })
  await gitText({ cwd, args: ["switch", "--quiet", "-c", "feature"], input: null })
  await commitFiles(cwd, prFiles)

  const prId = String(
    await openPr({
      cwd,
      remote: "origin",
      author: { name: "A", email: "a@example.com" },
      title: "直す",
      body: "",
      sourceBranch: "feature",
      targetBranch: "main",
      issueId: null,
    }),
  )
  const pr = await getPr({ cwd, prId })

  await pushHanko({ cwd, remote: "origin" })

  if (pr === null || pr instanceof Error) {
    throw new Error("テスト用の PR を作れなかった")
  }

  return { cwd, remotePath, pr }
}
