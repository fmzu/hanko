import { expect, test } from "bun:test"
import { recordHeadMove } from "#/pr/record-head-move"
import { createPr } from "#/pr/create-pr"
import { getPr } from "#/pr/get-pr"
import { makeTempRepo } from "#/test/make-temp-repo"
import { samplePrCreated } from "#/test/sample-pr-created"

const author = { name: "A", email: "a@example.com" }

test("head が動いたら記録し、同じ head なら書かずに null", async () => {
  const cwd = await makeTempRepo()
  const prId = String(await createPr({ cwd, author, payload: samplePrCreated() }))

  expect(await recordHeadMove({ cwd, prId, author, headSha: "1".repeat(40) })).toBeNull()
  expect(await recordHeadMove({ cwd, prId, author, headSha: "2".repeat(40) })).toMatchObject({
    payload: { kind: "pr.head_moved" },
  })
  expect(await recordHeadMove({ cwd, prId, author, headSha: "2".repeat(40) })).toBeNull()
  expect(await getPr({ cwd, prId })).toMatchObject({
    headSha: "2".repeat(40),
    createdHeadSha: "1".repeat(40),
  })
})
