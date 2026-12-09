import { expect, test } from "bun:test"
import { payloadSchema } from "#/event/event-schema"
import { samplePrCreated } from "#/test/sample-pr-created"

test("PR の作成は SHA-1 と SHA-256 の head を受け付ける", () => {
  expect(payloadSchema.safeParse(samplePrCreated()).success).toBe(true)
  expect(payloadSchema.safeParse({ ...samplePrCreated(), headSha: "a".repeat(64) }).success).toBe(
    true,
  )
})

test("PR の作成は、- で始まるブランチ・形の違う SHA・形の違う Issue の ID を断る", () => {
  expect(
    payloadSchema.safeParse({ ...samplePrCreated(), sourceBranch: "--upload-pack=x" }).success,
  ).toBe(false)
  expect(payloadSchema.safeParse({ ...samplePrCreated(), headSha: "HEAD" }).success).toBe(false)
  expect(payloadSchema.safeParse({ ...samplePrCreated(), issueId: "../x" }).success).toBe(false)
})

test("レビューの判定は決まった3つだけ", () => {
  expect(
    payloadSchema.safeParse({ kind: "review.added", verdict: "approve", body: "" }).success,
  ).toBe(true)
  expect(
    payloadSchema.safeParse({ kind: "review.added", verdict: "merge", body: "" }).success,
  ).toBe(false)
})

test("PR の作成は、改行や git の書き方で読みかわるブランチの名前を断る（置き場から来る名前のため）", () => {
  for (const name of [
    "main\n--- レビュー",
    "HEAD",
    "@",
    "main~1",
    "a:b",
    "refs/remotes/origin/main",
  ]) {
    expect(payloadSchema.safeParse({ ...samplePrCreated(), targetBranch: name }).success).toBe(
      false,
    )
  }
})
