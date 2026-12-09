import { expect, test } from "bun:test"
import { createPr } from "@hanko/core/pr/create-pr"
import { getPr } from "@hanko/core/pr/get-pr"
import { samplePrCreated } from "@hanko/core/test/sample-pr-created"
import { prCloseCommand } from "@/commands/pr-close-command"
import { makeInput } from "@/test/make-input"
import { makeSyncedClones } from "@/test/make-synced-clones"

test("PR を閉じ、もう一度閉じると失敗", async () => {
  const clones = await makeSyncedClones()
  const prId = String(
    await createPr({
      cwd: clones.alice,
      author: { name: "A", email: "a@example.com" },
      payload: samplePrCreated(),
    }),
  )
  const input = makeInput({ cwd: clones.alice, positionals: [prId], options: {} })

  expect((await prCloseCommand(input)).exitCode).toBe(0)
  expect(await getPr({ cwd: clones.alice, prId })).toMatchObject({ state: "closed" })
  expect((await prCloseCommand(input)).exitCode).toBe(1)
})
