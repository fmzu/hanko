import { expect, test } from "bun:test"
import { makeMergeRepo } from "@hanko/core/test/make-merge-repo"
import { pickPr } from "@hanko/core/test/pick-pr"
import { readPrDiff } from "#/read-pr-diff"

test("PR の記録から差分を出し、無い PR は Error", async () => {
  const repo = await makeMergeRepo({
    testScript: "",
    mainFiles: {},
    branches: { a: { "a.txt": "a\n" } },
  })

  expect(await readPrDiff({ cwd: repo.cwd, prId: pickPr(repo.prs, "a").id })).toContain("+a")
  expect(await readPrDiff({ cwd: repo.cwd, prId: "f".repeat(32) })).toBeInstanceOf(Error)
})
