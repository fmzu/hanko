import { expect, test } from "bun:test"
import { createPr } from "@hanko/core/pr/create-pr"
import { getPr } from "@hanko/core/pr/get-pr"
import { makeTempRepo } from "@hanko/core/test/make-temp-repo"
import { samplePrCreated } from "@hanko/core/test/sample-pr-created"
import { prCommentCommand } from "@/commands/pr-comment-command"
import { makeInput } from "@/test/make-input"

test("PR にコメントを書く。本文が無ければ失敗", async () => {
  const cwd = await makeTempRepo()
  const prId = String(
    await createPr({
      cwd,
      author: { name: "A", email: "a@example.com" },
      payload: samplePrCreated(),
    }),
  )

  expect(
    (await prCommentCommand(makeInput({ cwd, positionals: [prId], options: { body: "見ます" } })))
      .exitCode,
  ).toBe(0)
  expect(
    (await prCommentCommand(makeInput({ cwd, positionals: [prId], options: {} }))).exitCode,
  ).toBe(1)
  expect(await getPr({ cwd, prId })).toMatchObject({ comments: [{ body: "見ます" }] })
})
