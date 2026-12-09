import { expect, test } from "bun:test"
import { listPrIds } from "#/pr/list-pr-ids"
import { createPr } from "#/pr/create-pr"
import { createIssue } from "#/issue/create-issue"
import { makeTempRepo } from "#/test/make-temp-repo"
import { samplePrCreated } from "#/test/sample-pr-created"

test("PR の ID だけを返す（Issue は入れない）", async () => {
  const cwd = await makeTempRepo()
  const author = { name: "A", email: "a@example.com" }
  const prId = String(await createPr({ cwd, author, payload: samplePrCreated() }))

  await createIssue({ cwd, author, title: "題", body: "" })

  expect(await listPrIds(cwd)).toEqual([prId])
})
