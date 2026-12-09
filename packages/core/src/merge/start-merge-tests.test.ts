import { expect, test } from "bun:test"
import { readPrCheck } from "#/check/read-pr-check"
import { gitText } from "#/git/git-text"
import { startMergeTests } from "#/merge/start-merge-tests"
import { makeMergeRepo } from "#/test/make-merge-repo"
import { pickPr } from "#/test/pick-pr"

test("マージのコミットの場所に running を書いて返し、使えない SHA は Error", async () => {
  const repo = await makeMergeRepo({
    testScript: "process.exit(0)",
    mainFiles: {},
    branches: { a: { "a.txt": "a" } },
  })
  const prId = pickPr(repo.prs, "a").id
  const targetSha = String(
    await gitText({ cwd: repo.cwd, args: ["rev-parse", "main"], input: null }),
  )
  const mergeSha = pickPr(repo.prs, "a").headSha.replace(/^./, "0")
  const props = { cwd: repo.cwd, prId, targetSha }
  const started = await startMergeTests({ ...props, mergeSha })
  const saved = await readPrCheck({ cwd: repo.cwd, prId, headSha: mergeSha })

  expect(started instanceof Error ? null : started.started).toMatchObject({
    status: "running",
    headSha: mergeSha,
  })
  expect(saved instanceof Error ? null : saved.result).toMatchObject({ status: "running" })
  expect(await startMergeTests({ ...props, mergeSha: "x" })).toBeInstanceOf(Error)
})
