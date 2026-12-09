import { expect, test } from "bun:test"
import { commentPr } from "#/pr/comment-pr"
import { createPr } from "#/pr/create-pr"
import { getPr } from "#/pr/get-pr"
import { makeTempRepo } from "#/test/make-temp-repo"
import { samplePrCreated } from "#/test/sample-pr-created"

const author = { name: "A", email: "a@example.com" }

test("PR にコメントを書く。空のコメントは Error", async () => {
  const cwd = await makeTempRepo()
  const prId = String(await createPr({ cwd, author, payload: samplePrCreated() }))

  await commentPr({ cwd, prId, author, body: "見ます" })

  expect(await commentPr({ cwd, prId, author, body: "" })).toBeInstanceOf(Error)
  expect(await getPr({ cwd, prId })).toMatchObject({ comments: [{ body: "見ます" }] })
})
