import { expect, test } from "bun:test"
import { addReview } from "#/pr/add-review"
import { createPr } from "#/pr/create-pr"
import { getPr } from "#/pr/get-pr"
import { makeTempRepo } from "#/test/make-temp-repo"
import { samplePrCreated } from "#/test/sample-pr-created"

const author = { name: "A", email: "a@example.com" }

test("PR にレビューを書く。本文は空でもよい", async () => {
  const cwd = await makeTempRepo()
  const prId = String(await createPr({ cwd, author, payload: samplePrCreated() }))

  await addReview({ cwd, prId, author, verdict: "approve", body: "" })

  expect(await getPr({ cwd, prId })).toMatchObject({
    reviews: [{ verdict: "approve", body: "", author }],
  })
})
