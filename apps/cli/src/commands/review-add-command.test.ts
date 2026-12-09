import { expect, test } from "bun:test"
import { createPr } from "@hanko/core/pr/create-pr"
import { getPr } from "@hanko/core/pr/get-pr"
import { makeTempRepo } from "@hanko/core/test/make-temp-repo"
import { samplePrCreated } from "@hanko/core/test/sample-pr-created"
import { reviewAddCommand } from "@/commands/review-add-command"
import { makeInput } from "@/test/make-input"

test("PR にレビューを書く", async () => {
  const cwd = await makeTempRepo()
  const prId = String(
    await createPr({
      cwd,
      author: { name: "A", email: "a@example.com" },
      payload: samplePrCreated(),
    }),
  )
  const result = await reviewAddCommand(
    makeInput({
      cwd,
      positionals: [prId],
      options: { verdict: "request_changes", body: "テストが無い" },
    }),
  )

  expect(result.stdout).toBe("レビューを書いた（request_changes）（未送信）\n")
  expect(await getPr({ cwd, prId })).toMatchObject({
    reviews: [{ verdict: "request_changes", body: "テストが無い" }],
  })
})

test("判定が無ければ、PR を探す前に失敗", async () => {
  const cwd = await makeTempRepo()
  const result = await reviewAddCommand(makeInput({ cwd, positionals: ["abcd"], options: {} }))

  expect(result.stderr).toContain("--verdict")
})
