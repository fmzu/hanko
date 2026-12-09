import { expect, test } from "bun:test"
import { join } from "node:path"
import { sendAfterWrite } from "#/sync/send-after-write"
import { createIssue } from "#/issue/create-issue"
import { listRefs } from "#/store/list-refs"
import { gitText } from "#/git/git-text"
import { makeTempRemote } from "#/test/make-temp-remote"
import { cloneTemp } from "#/test/clone-temp"

const author = { name: "A", email: "a@example.com" }

test("送れたら null で、置き場に記録が届く", async () => {
  const remotePath = await makeTempRemote()
  const cwd = await cloneTemp(remotePath, "a@example.com")

  await createIssue({ cwd, author, title: "題", body: "" })

  expect(await sendAfterWrite(cwd)).toBeNull()

  const remoteRefs = await listRefs({ cwd: remotePath, prefix: "refs/hanko/issues/" })

  expect(remoteRefs instanceof Error ? null : remoteRefs.size).toBe(1)
})

test("置き場に届かなければ理由の文を返し、手元の記録は残る", async () => {
  const remotePath = await makeTempRemote()
  const cwd = await cloneTemp(remotePath, "a@example.com")

  await createIssue({ cwd, author, title: "題", body: "" })
  await gitText({
    cwd,
    args: ["remote", "set-url", "origin", join(remotePath, "missing")],
    input: null,
  })

  expect(typeof (await sendAfterWrite(cwd))).toBe("string")

  const localRefs = await listRefs({ cwd, prefix: "refs/hanko/issues/" })

  expect(localRefs instanceof Error ? null : localRefs.size).toBe(1)
})
