import { expect, test } from "bun:test"
import { closePr } from "#/pr/close-pr"
import { createPr } from "#/pr/create-pr"
import { getPr } from "#/pr/get-pr"
import { recordMerge } from "#/pr/record-merge"
import { makeTempRepo } from "#/test/make-temp-repo"
import { samplePrCreated } from "#/test/sample-pr-created"

const author = { name: "A", email: "a@example.com" }

test("マージを記録する。二度目は Error", async () => {
  const cwd = await makeTempRepo()
  const prId = String(await createPr({ cwd, author, payload: samplePrCreated() }))
  const props = { cwd, prId, author, targetSha: "9".repeat(40), outside: false }

  await recordMerge(props)

  expect(await getPr({ cwd, prId })).toMatchObject({ state: "merged", mergedSha: "9".repeat(40) })
  expect(await recordMerge(props)).toBeInstanceOf(Error)
})

test("閉じた PR でも、外で入っていればマージ済みにする", async () => {
  const cwd = await makeTempRepo()
  const prId = String(await createPr({ cwd, author, payload: samplePrCreated() }))

  await closePr({ cwd, prId, author })
  await recordMerge({ cwd, prId, author, targetSha: "9".repeat(40), outside: true })

  expect(await getPr({ cwd, prId })).toMatchObject({ state: "merged" })
})
