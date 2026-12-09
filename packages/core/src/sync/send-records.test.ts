import { expect, test } from "bun:test"
import { createIssue } from "#/issue/create-issue"
import { listRefs } from "#/store/list-refs"
import { gitText } from "#/git/git-text"
import { sendRecords } from "#/sync/send-records"
import { cloneTemp } from "#/test/clone-temp"
import { makeTempRemote } from "#/test/make-temp-remote"

test("指定した置き場へ送り、届かなければ理由の文を返す", async () => {
  const cwd = await cloneTemp(await makeTempRemote(), "a@example.com")
  const other = await makeTempRemote()

  await gitText({ cwd, args: ["remote", "add", "other", other], input: null })
  await createIssue({ cwd, author: { name: "A", email: "a@example.com" }, title: "題", body: "" })

  expect(await sendRecords({ cwd, remote: "other" })).toBeNull()

  const remoteRefs = await listRefs({ cwd: other, prefix: "refs/hanko/issues/" })

  expect(remoteRefs instanceof Error ? null : remoteRefs.size).toBe(1)
  expect(await sendRecords({ cwd, remote: "nothing" })).toBeString()
})
