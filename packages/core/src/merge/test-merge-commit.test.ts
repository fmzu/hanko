import { expect, test } from "bun:test"
import { gitText } from "#/git/git-text"
import { testMergeCommit } from "#/merge/test-merge-commit"
import { makeMergeRepo } from "#/test/make-merge-repo"
import { pickPr } from "#/test/pick-pr"

test("合わせたコミットで test が通ればそのコミットを返し、通らなければ Error", async () => {
  const repo = await makeMergeRepo({
    testScript: "process.exit(require('fs').existsSync('bad.txt') ? 1 : 0)",
    mainFiles: {},
    branches: { good: { "good.txt": "x" }, bad: { "bad.txt": "x" } },
  })
  const targetSha = String(
    await gitText({ cwd: repo.cwd, args: ["rev-parse", "main"], input: null }),
  )
  const good = pickPr(repo.prs, "good")
  const bad = pickPr(repo.prs, "bad")

  expect(
    await testMergeCommit({ cwd: repo.cwd, pr: good, headSha: good.headSha, targetSha }),
  ).toMatch(/^[0-9a-f]{40}$/)
  expect(
    String(await testMergeCommit({ cwd: repo.cwd, pr: bad, headSha: bad.headSha, targetSha })),
  ).toBe("Error: 合わせたあとのテストが通らない: failed")
})
