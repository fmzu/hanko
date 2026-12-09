import { expect, test } from "bun:test"
import { makeMergeRepo } from "@hanko/core/test/make-merge-repo"
import { pickPr } from "@hanko/core/test/pick-pr"
import { readChangedGenerated } from "#/read-changed-generated"

test("入れ先の .gitattributes で読み、PR の側で足した指定は使わない", async () => {
  const repo = await makeMergeRepo({
    testScript: "",
    mainFiles: { ".gitattributes": "dist/** linguist-generated\n" },
    branches: {
      a: { "dist/a.js": "a\n", "src/b.ts": "b\n", ".gitattributes": "src/** linguist-generated\n" },
    },
  })
  const pr = pickPr(repo.prs, "a")
  const flags = await readChangedGenerated({
    cwd: repo.cwd,
    baseRef: "refs/remotes/origin/main",
    headSha: pr.headSha,
  })

  expect(flags).toEqual({ "dist/a.js": true })
})

test("読めなければ空", async () => {
  const repo = await makeMergeRepo({ testScript: "", mainFiles: {}, branches: {} })

  expect(
    await readChangedGenerated({
      cwd: repo.cwd,
      baseRef: "refs/remotes/origin/main",
      headSha: "f".repeat(40),
    }),
  ).toEqual({})
})
