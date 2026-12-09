import { expect, test } from "bun:test"
import { closePr } from "#/pr/close-pr"
import { createPr } from "#/pr/create-pr"
import { getPr } from "#/pr/get-pr"
import { recordMerge } from "#/pr/record-merge"
import { makeTempRepo } from "#/test/make-temp-repo"
import { samplePrCreated } from "#/test/sample-pr-created"

const author = { name: "A", email: "a@example.com" }

test("開いている PR を閉じる。もう一度閉じると Error", async () => {
  const cwd = await makeTempRepo()
  const prId = String(await createPr({ cwd, author, payload: samplePrCreated() }))

  await closePr({ cwd, prId, author })

  expect(await getPr({ cwd, prId })).toMatchObject({ state: "closed" })
  expect(await closePr({ cwd, prId, author })).toBeInstanceOf(Error)
})

test("マージ済みの PR は閉じない", async () => {
  const cwd = await makeTempRepo()
  const prId = String(await createPr({ cwd, author, payload: samplePrCreated() }))

  await recordMerge({ cwd, prId, author, targetSha: "9".repeat(40), outside: true })

  expect(await closePr({ cwd, prId, author })).toBeInstanceOf(Error)
})

test("無い PR は Error", async () => {
  const cwd = await makeTempRepo()

  expect(await closePr({ cwd, prId: "a".repeat(32), author })).toBeInstanceOf(Error)
})
