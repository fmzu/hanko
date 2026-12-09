import { expect, test } from "bun:test"
import { ensureCheckResult } from "#/serve/ensure-check-result"
import { makeCheckedRepo } from "#/test/make-checked-repo"
import { gitText } from "#/git/git-text"
import { commitFiles } from "#/test/commit-files"

test("まだなら流し、流した結果があればそれを返す", async () => {
  const repo = await makeCheckedRepo({ "ok.txt": "ok" })
  const targetSha = String(
    await gitText({ cwd: repo.cwd, args: ["rev-parse", "refs/remotes/origin/main"], input: null }),
  )
  const props = {
    cwd: repo.cwd,
    remote: "origin",
    pr: repo.pr,
    headSha: repo.pr.headSha,
    targetSha,
  }
  const first = await ensureCheckResult(props)
  const second = await ensureCheckResult(props)

  expect(first).toMatchObject({ ranCheck: true, result: { status: "passed" } })
  expect(second).toMatchObject({ ranCheck: false, result: { status: "passed" } })
})

test("入れ先の .hanko が変わったら、同じ head でも流し直す", async () => {
  const repo = await makeCheckedRepo({ "ok.txt": "ok" })
  const props = { cwd: repo.cwd, remote: "origin", pr: repo.pr, headSha: repo.pr.headSha }
  const mainSha = async () =>
    String(
      await gitText({
        cwd: repo.cwd,
        args: ["rev-parse", "refs/remotes/origin/main"],
        input: null,
      }),
    )

  await ensureCheckResult({ ...props, targetSha: await mainSha() })
  await gitText({ cwd: repo.cwd, args: ["switch", "--quiet", "main"], input: null })
  await commitFiles(repo.cwd, { ".hanko/ai-review.sh": "exit 0" })
  await gitText({ cwd: repo.cwd, args: ["push", "--quiet", "origin", "main"], input: null })

  expect(await ensureCheckResult({ ...props, targetSha: await mainSha() })).toMatchObject({
    ranCheck: true,
  })
})
