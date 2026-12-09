import { expect, test } from "bun:test"
import { mkdtemp } from "node:fs/promises"
import { tmpdir } from "node:os"
import { join } from "node:path"
import { GitError } from "#/git/git-error"
import { getRef } from "#/store/get-ref"
import { writeEventCommit } from "#/store/write-event-commit"
import { gitText } from "#/git/git-text"
import { makeTempRepo } from "#/test/make-temp-repo"
import { sampleEvent } from "#/test/sample-event"

test("無い ref は null", async () => {
  const cwd = await makeTempRepo()

  expect(await getRef({ cwd, ref: "refs/hanko/issues/none" })).toBeNull()
})

test("ある ref はコミットの SHA", async () => {
  const cwd = await makeTempRepo()
  const event = sampleEvent({
    lamport: 1,
    email: "a@example.com",
    payload: { kind: "issue.closed" },
  })
  const commit = await writeEventCommit({ cwd, parent: null, event })

  await gitText({ cwd, args: ["update-ref", "refs/hanko/issues/x", String(commit)], input: null })

  expect(await getRef({ cwd, ref: "refs/hanko/issues/x" })).toBe(String(commit))
})

test("git リポジトリでなければ、無いではなく GitError", async () => {
  const notRepo = await mkdtemp(join(tmpdir(), "hanko-not-repo-"))

  expect(await getRef({ cwd: notRepo, ref: "refs/hanko/issues/x" })).toBeInstanceOf(GitError)
})
