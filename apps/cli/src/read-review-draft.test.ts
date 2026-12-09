import { expect, test } from "bun:test"
import { readReviewDraft } from "@/read-review-draft"
import { makeInput } from "@/test/make-input"

test("判定と本文を読む。本文は無くてもよい", async () => {
  expect(
    await readReviewDraft(
      makeInput({ cwd: ".", positionals: [], options: { verdict: "approve" } }),
    ),
  ).toEqual({ verdict: "approve", body: "" })
  expect(
    await readReviewDraft(
      makeInput({ cwd: ".", positionals: [], options: { verdict: "comment", body: "気になる" } }),
    ),
  ).toEqual({ verdict: "comment", body: "気になる" })
})

test("判定が無い・知らない値なら Error", async () => {
  expect(
    await readReviewDraft(makeInput({ cwd: ".", positionals: [], options: {} })),
  ).toBeInstanceOf(Error)
  expect(
    await readReviewDraft(makeInput({ cwd: ".", positionals: [], options: { verdict: "lgtm" } })),
  ).toBeInstanceOf(Error)
})
