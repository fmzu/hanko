import { expect, test } from "bun:test"
import { listPrs } from "#/pr/list-prs"
import { createPr } from "#/pr/create-pr"
import { commentPr } from "#/pr/comment-pr"
import { makeTempRepo } from "#/test/make-temp-repo"
import { samplePrCreated } from "#/test/sample-pr-created"

const author = { name: "A", email: "a@example.com" }

test("更新の新しい順に返す", async () => {
  const cwd = await makeTempRepo()
  const olderId = String(
    await createPr({ cwd, author, payload: { ...samplePrCreated(), title: "先に出した" } }),
  )

  await Bun.sleep(5)
  await createPr({ cwd, author, payload: { ...samplePrCreated(), title: "後に出した" } })
  await Bun.sleep(5)
  await commentPr({ cwd, prId: olderId, author, body: "動いた" })

  const listed = await listPrs(cwd)

  expect(listed instanceof Error ? null : listed.prs.map((pr) => pr.title)).toEqual([
    "先に出した",
    "後に出した",
  ])
})
