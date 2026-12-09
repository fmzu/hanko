import { expect, test } from "bun:test"
import { getIssue } from "@hanko/core/issue/get-issue"
import { listRefs } from "@hanko/core/store/list-refs"
import { issueCreateCommand } from "@/commands/issue-create-command"
import { makeInput } from "@/test/make-input"
import { makeSyncedClones } from "@/test/make-synced-clones"

test("Issue を作り（本文は標準入力から）、置き場へ送る", async () => {
  const clones = await makeSyncedClones()
  const result = await issueCreateCommand(
    makeInput(
      { cwd: clones.alice, positionals: [], options: { json: true, title: "題", bodyFile: "-" } },
      "本文\n",
    ),
  )
  const output = JSON.parse(result.stdout)
  const remoteRefs = await listRefs({ cwd: clones.remotePath, prefix: "refs/hanko/issues/" })

  expect(output).toMatchObject({ ok: true, sent: true })
  expect(await getIssue({ cwd: clones.alice, issueId: output.id })).toMatchObject({
    title: "題",
    body: "本文",
  })
  expect(remoteRefs instanceof Error ? null : remoteRefs.size).toBe(1)
})

test("題が無ければ失敗", async () => {
  const clones = await makeSyncedClones()

  expect(
    (await issueCreateCommand(makeInput({ cwd: clones.alice, positionals: [], options: {} })))
      .exitCode,
  ).toBe(1)
})
