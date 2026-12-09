import { expect, test } from "bun:test"
import { createPr } from "#/pr/create-pr"
import { getPr } from "#/pr/get-pr"
import { listPrIds } from "#/pr/list-pr-ids"
import { makeTempRepo } from "#/test/make-temp-repo"
import { samplePrCreated } from "#/test/sample-pr-created"

const author = { name: "A", email: "a@example.com" }

test("作った PR を ID で読める", async () => {
  const cwd = await makeTempRepo()
  const prId = String(await createPr({ cwd, author, payload: samplePrCreated() }))

  expect(await getPr({ cwd, prId })).toMatchObject({ id: prId, title: "直す", author })
})

test("形が違えば Error で、PR は作られない", async () => {
  const cwd = await makeTempRepo()

  expect(
    await createPr({ cwd, author, payload: { ...samplePrCreated(), headSha: "xyz" } }),
  ).toBeInstanceOf(Error)
  expect(await listPrIds(cwd)).toEqual([])
})
