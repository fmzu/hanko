import { expect, test } from "bun:test"
import { gitText } from "@hanko/core/git/git-text"
import { createIssue } from "@hanko/core/issue/create-issue"
import { issueShowCommand } from "@/commands/issue-show-command"
import { makeInput } from "@/test/make-input"
import { makeSyncedClones } from "@/test/make-synced-clones"

test("短い ID で Issue を1件出す", async () => {
  const clones = await makeSyncedClones()
  const issueId = String(
    await createIssue({
      cwd: clones.alice,
      author: { name: "A", email: "a@example.com" },
      title: "題",
      body: "本文",
    }),
  )
  const result = await issueShowCommand(
    makeInput({ cwd: clones.alice, positionals: [issueId.slice(0, 5)], options: { json: true } }),
  )

  expect(JSON.parse(result.stdout).issue).toMatchObject({ id: issueId, title: "題", body: "本文" })
})

test("無い ID なら失敗", async () => {
  const clones = await makeSyncedClones()

  expect(
    (await issueShowCommand(makeInput({ cwd: clones.alice, positionals: ["abcd"], options: {} })))
      .exitCode,
  ).toBe(1)
})

test("形の違う記録を読み飛ばしたら、注意に出す", async () => {
  const clones = await makeSyncedClones()
  const cwd = clones.alice
  const issueId = String(
    await createIssue({
      cwd,
      author: { name: "A", email: "a@example.com" },
      title: "題",
      body: "",
    }),
  )
  const ref = `refs/hanko/issues/${issueId}`
  const emptyTree = await gitText({
    cwd,
    args: ["hash-object", "-t", "tree", "--stdin", "-w"],
    input: "",
  })
  const broken = await gitText({
    cwd,
    args: ["commit-tree", String(emptyTree), "-p", ref, "-m", "hanko: x\n\n{}"],
    input: null,
  })

  await gitText({ cwd, args: ["update-ref", ref, String(broken)], input: null })

  const result = await issueShowCommand(makeInput({ cwd, positionals: [issueId], options: {} }))

  expect(result.stderr).toContain(`形の違う記録を読み飛ばした: ${broken}`)
})
