import { expect, test } from "bun:test"
import { createIssue } from "@hanko/core/issue/create-issue"
import { getIssue } from "@hanko/core/issue/get-issue"
import { issueCloseCommand } from "@/commands/issue-close-command"
import { makeInput } from "@/test/make-input"
import { makeSyncedClones } from "@/test/make-synced-clones"

test("Issue を閉じ、もう一度閉じると失敗", async () => {
  const clones = await makeSyncedClones()
  const issueId = String(
    await createIssue({
      cwd: clones.alice,
      author: { name: "A", email: "a@example.com" },
      title: "題",
      body: "",
    }),
  )
  const input = makeInput({ cwd: clones.alice, positionals: [issueId], options: {} })

  expect((await issueCloseCommand(input)).exitCode).toBe(0)
  expect(await getIssue({ cwd: clones.alice, issueId })).toMatchObject({ isClosed: true })
  expect((await issueCloseCommand(input)).exitCode).toBe(1)
})
