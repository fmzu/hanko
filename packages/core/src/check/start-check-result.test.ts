import { expect, test } from "bun:test"
import { startCheckResult } from "#/check/start-check-result"
import { gitText } from "#/git/git-text"
import { makeCheckedRepo } from "#/test/make-checked-repo"

test("入れ先の .hanko の ID と目印を入れた running の結果を作る", async () => {
  const repo = await makeCheckedRepo({
    "package.json": JSON.stringify({ scripts: { test: "true" } }),
  })
  const targetSha = String(
    await gitText({ cwd: repo.cwd, args: ["rev-parse", "refs/remotes/origin/main"], input: null }),
  )
  const result = await startCheckResult({
    cwd: repo.cwd,
    prId: repo.pr.id,
    headSha: repo.pr.headSha,
    targetSha,
  })

  expect(result).toMatchObject({ status: "running", targetSha, marks: { touchesScripts: true } })
  expect(result instanceof Error ? null : result.configTree).toMatch(/^[0-9a-f]{40}$/)
})
