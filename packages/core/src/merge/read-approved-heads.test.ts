import { expect, test } from "bun:test"
import { readApprovedHeads } from "#/merge/read-approved-heads"
import { makeMergeRepo } from "#/test/make-merge-repo"
import { pickPr } from "#/test/pick-pr"

const author = { name: "人", email: "person@example.com" }

test("承認できれば判定に使った先頭を返し、できなければ理由つきの Error", async () => {
  const repo = await makeMergeRepo({
    testScript: "process.exit(0)",
    mainFiles: {},
    branches: { a: { "a.txt": "a" } },
  })
  const pr = pickPr(repo.prs, "a")
  const props = { cwd: repo.cwd, remote: "origin", author }

  expect(await readApprovedHeads({ ...props, pr })).toMatchObject({ headSha: pr.headSha })
  expect(String(await readApprovedHeads({ ...props, pr: { ...pr, state: "closed" } }))).toBe(
    "Error: まだマージできない: PR は開いていない（closed）",
  )
})
