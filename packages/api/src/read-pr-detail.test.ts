import { expect, test } from "bun:test"
import { makeMergeRepo } from "@hanko/core/test/make-merge-repo"
import { pickPr } from "@hanko/core/test/pick-pr"
import { readPrDetail } from "#/read-pr-detail"

test("PR と変わったファイルと判定を返し、無い PR は Error", async () => {
  const repo = await makeMergeRepo({
    testScript: "process.exit(0)",
    mainFiles: {},
    branches: { a: { "a.txt": "a" } },
  })
  const pr = pickPr(repo.prs, "a")

  expect(await readPrDetail({ cwd: repo.cwd, prId: pr.id })).toMatchObject({
    pr: { id: pr.id },
    issue: null,
    files: ["a.txt"],
    row: { approvable: true },
  })
  expect(await readPrDetail({ cwd: repo.cwd, prId: "f".repeat(32) })).toBeInstanceOf(Error)
})

test("頭の7文字の ID でも開ける", async () => {
  const repo = await makeMergeRepo({
    testScript: "process.exit(0)",
    mainFiles: {},
    branches: { a: { "a.txt": "a" } },
  })
  const pr = pickPr(repo.prs, "a")

  expect(await readPrDetail({ cwd: repo.cwd, prId: pr.id.slice(0, 7) })).toMatchObject({
    pr: { id: pr.id },
  })
})
