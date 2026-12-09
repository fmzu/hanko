import { gitText } from "#/git/git-text"
import { getPr } from "#/pr/get-pr"
import { openPr } from "#/pr/open-pr"
import type { Pr } from "#/pr/types"
import { commitFiles } from "#/test/commit-files"

/** テスト用に、main から name のブランチを分けてファイルを書き、PR を出す */
export async function openBranchPr(
  cwd: string,
  name: string,
  files: Record<string, string>,
): Promise<Pr> {
  await gitText({ cwd, args: ["switch", "--quiet", "-c", name, "main"], input: null })
  await commitFiles(cwd, files)

  const author = { name: "A", email: "a@example.com" }
  const request = { cwd, remote: "origin", author, title: name, body: "", issueId: null }
  const prId = String(await openPr({ ...request, sourceBranch: name, targetBranch: "main" }))
  const pr = await getPr({ cwd, prId })

  if (pr === null || pr instanceof Error) {
    throw new Error(`テスト用の PR を作れなかった: ${name}`)
  }

  return pr
}
