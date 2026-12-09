import { expect, test } from "bun:test"
import { getPrDiff } from "#/pr/get-pr-diff"
import { makeMergeRepo } from "#/test/make-merge-repo"
import { pickPr } from "#/test/pick-pr"

test("入れ先と分かれたところから head までの差分を返し、無いコミットは Error", async () => {
  const repo = await makeMergeRepo({
    testScript: "",
    mainFiles: {},
    branches: { a: { "a.txt": "a\n" } },
  })
  const pr = pickPr(repo.prs, "a")
  const base = { cwd: repo.cwd, baseRef: "refs/remotes/origin/main" }

  expect(await getPrDiff({ ...base, headSha: pr.headSha })).toContain("+++ b/a.txt")
  expect(await getPrDiff({ ...base, headSha: "f".repeat(40) })).toBeInstanceOf(Error)
})
