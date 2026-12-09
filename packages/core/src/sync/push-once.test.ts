import { expect, test } from "bun:test"
import { join } from "node:path"
import { tmpdir } from "node:os"
import { pushOnce } from "#/sync/push-once"
import { createIssue } from "#/issue/create-issue"
import { gitText } from "#/git/git-text"
import { GitError } from "#/git/git-error"
import { makeTempRemote } from "#/test/make-temp-remote"
import { cloneTemp } from "#/test/clone-temp"

const author = { name: "A", email: "a@example.com" }

test("全部届けば、断られた ref は無い", async () => {
  const cwd = await cloneTemp(await makeTempRemote(), "a@example.com")

  await createIssue({ cwd, author, title: "題", body: "" })

  expect(await pushOnce({ cwd, remote: "origin" })).toEqual([])
})

test("置き場に届かなければ GitError", async () => {
  const cwd = await cloneTemp(await makeTempRemote(), "a@example.com")

  await createIssue({ cwd, author, title: "題", body: "" })
  await gitText({
    cwd,
    args: ["remote", "set-url", "origin", join(tmpdir(), "hanko-gone")],
    input: null,
  })

  expect(await pushOnce({ cwd, remote: "origin" })).toBeInstanceOf(GitError)
})
