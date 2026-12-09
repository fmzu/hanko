import { expect, test } from "bun:test"
import { getConfigTree } from "#/check/get-config-tree"
import { isCheckStale } from "#/check/is-check-stale"
import { gitText } from "#/git/git-text"
import { commitFiles } from "#/test/commit-files"
import { makeCheckedRepo } from "#/test/make-checked-repo"
import { sampleCheckResult } from "#/test/sample-check-result"

test("入れ先の .hanko が変わったら古いとみなす。ほかのファイルが動いただけなら古くない", async () => {
  const repo = await makeCheckedRepo({})
  const mainSha = String(
    await gitText({ cwd: repo.cwd, args: ["rev-parse", "origin/main"], input: null }),
  )
  const configTree = await getConfigTree({ cwd: repo.cwd, targetSha: mainSha })
  const result = {
    ...sampleCheckResult(),
    configTree: configTree instanceof Error ? null : configTree,
  }
  const mainNow = async () =>
    String(await gitText({ cwd: repo.cwd, args: ["rev-parse", "origin/main"], input: null }))
  const props = { cwd: repo.cwd, result }

  expect(await isCheckStale({ ...props, targetSha: mainSha })).toBe(false)

  await gitText({ cwd: repo.cwd, args: ["switch", "--quiet", "main"], input: null })
  await commitFiles(repo.cwd, { "other.txt": "x" })
  await gitText({ cwd: repo.cwd, args: ["push", "--quiet", "origin", "main"], input: null })

  expect(await isCheckStale({ ...props, targetSha: await mainNow() })).toBe(false)

  await commitFiles(repo.cwd, { ".hanko/ai-review.sh": "exit 1" })
  await gitText({ cwd: repo.cwd, args: ["push", "--quiet", "origin", "main"], input: null })

  expect(await isCheckStale({ ...props, targetSha: await mainNow() })).toBe(true)
})
