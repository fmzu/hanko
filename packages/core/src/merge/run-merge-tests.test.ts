import { expect, test } from "bun:test"
import { readPrCheck } from "#/check/read-pr-check"
import { gitText } from "#/git/git-text"
import { buildMergeCommit } from "#/merge/build-merge-commit"
import { readTestConfig } from "#/merge/read-test-config"
import { runMergeTests } from "#/merge/run-merge-tests"
import { makeMergeRepo } from "#/test/make-merge-repo"
import { pickPr } from "#/test/pick-pr"

test("マージのコミットで test を流し、結果をそのコミットの場所に残す", async () => {
  const repo = await makeMergeRepo({
    testScript: "process.exit(0)",
    mainFiles: {},
    branches: { a: { "a.txt": "a" } },
  })
  const pr = pickPr(repo.prs, "a")
  const targetSha = String(
    await gitText({ cwd: repo.cwd, args: ["rev-parse", "main"], input: null }),
  )
  const mergeSha = String(
    await buildMergeCommit({ cwd: repo.cwd, pr, headSha: pr.headSha, targetSha }),
  )
  const config = await readTestConfig({ cwd: repo.cwd, targetSha })

  if (config instanceof Error) {
    throw config
  }

  const result = await runMergeTests({ cwd: repo.cwd, pr, mergeSha, targetSha, config })
  const saved = await readPrCheck({ cwd: repo.cwd, prId: pr.id, headSha: mergeSha })

  expect(result).toMatchObject({ status: "passed", headSha: mergeSha })
  expect(saved instanceof Error ? null : saved.result).toMatchObject({ status: "passed" })
  expect(
    await runMergeTests({ cwd: repo.cwd, pr, mergeSha: "not-a-sha", targetSha, config }),
  ).toBeInstanceOf(Error)
})
