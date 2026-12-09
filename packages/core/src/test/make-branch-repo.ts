import { gitText } from "#/git/git-text"
import { makeTempRemote } from "#/test/make-temp-remote"
import { cloneTemp } from "#/test/clone-temp"

/**
 * テスト用に、置き場と clone を作り、main に1つコミットして置き場へ送り、
 * そこから分けた feature ブランチに1つコミットしておく（PR を出せる状態）。
 */
export async function makeBranchRepo(): Promise<{ remotePath: string; cwd: string }> {
  const remotePath = await makeTempRemote()
  const cwd = await cloneTemp(remotePath, "a@example.com")
  const steps = [
    ["switch", "--quiet", "-c", "main"],
    ["commit", "--quiet", "--allow-empty", "-m", "最初"],
    ["push", "--quiet", "origin", "main"],
    ["remote", "set-head", "origin", "main"],
    ["switch", "--quiet", "-c", "feature"],
    ["commit", "--quiet", "--allow-empty", "-m", "変更"],
  ]

  for (const args of steps) {
    await gitText({ cwd, args, input: null })
  }

  return { remotePath, cwd }
}
