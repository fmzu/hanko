import { expect, test } from "bun:test"
import { appendPrEvent } from "#/pr/append-pr-event"
import { createPr } from "#/pr/create-pr"
import { listPrIds } from "#/pr/list-pr-ids"
import { makeTempRepo } from "#/test/make-temp-repo"
import { samplePrCreated } from "#/test/sample-pr-created"

const author = { name: "A", email: "a@example.com" }
const payload = { kind: "comment.added" as const, body: "本文" }

test("書いてよければ出来事を足し、断られたら書かない", async () => {
  const cwd = await makeTempRepo()
  const prId = String(await createPr({ cwd, author, payload: samplePrCreated() }))
  const refusal = new Error("だめ")

  expect(await appendPrEvent({ cwd, prId, author, payload, canAppend: () => null })).toMatchObject({
    lamport: 2,
    payload,
  })
  expect(await appendPrEvent({ cwd, prId, author, payload, canAppend: () => refusal })).toBe(
    refusal,
  )
})

test("無い PR には書かず、ref も作らない", async () => {
  const cwd = await makeTempRepo()

  expect(
    await appendPrEvent({ cwd, prId: "d".repeat(32), author, payload, canAppend: () => null }),
  ).toBeInstanceOf(Error)
  expect(await listPrIds(cwd)).toEqual([])
})
