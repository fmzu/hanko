import { expect, test } from "bun:test"
import { writeFile } from "node:fs/promises"
import { join } from "node:path"
import { advanceRef } from "#/store/advance-ref"
import { getRef } from "#/store/get-ref"
import { writeEventCommit } from "#/store/write-event-commit"
import { GitError } from "#/git/git-error"
import { gitText } from "#/git/git-text"
import { makeTempRepo } from "#/test/make-temp-repo"
import { sampleEvent } from "#/test/sample-event"

const ref = "refs/hanko/issues/x"
const event = sampleEvent({ lamport: 1, email: "a@example.com", payload: { kind: "issue.closed" } })

test("ref が parent のままなら進める", async () => {
  const cwd = await makeTempRepo()
  const commit = String(await writeEventCommit({ cwd, parent: null, event }))

  expect(await advanceRef({ cwd, ref, commit, parent: null })).toBe(true)
  expect(await getRef({ cwd, ref })).toBe(commit)
})

test("先に他の書き込みで ref が動いていたら false で、他の書き込みを上書きしない", async () => {
  const cwd = await makeTempRepo()
  const other = String(await writeEventCommit({ cwd, parent: null, event }))
  const mine = String(
    await writeEventCommit({ cwd, parent: null, event: { ...event, lamport: 2 } }),
  )

  await gitText({ cwd, args: ["update-ref", ref, other], input: null })

  expect(await advanceRef({ cwd, ref, commit: mine, parent: null })).toBe(false)
  expect(await getRef({ cwd, ref })).toBe(other)
})

test("ref が動いていないのに失敗したら GitError（ロックが残っている）", async () => {
  const cwd = await makeTempRepo()
  const commit = String(await writeEventCommit({ cwd, parent: null, event }))
  const gitDir = await gitText({ cwd, args: ["rev-parse", "--absolute-git-dir"], input: null })

  await gitText({ cwd, args: ["update-ref", "refs/hanko/issues/y", commit], input: null })
  await writeFile(join(String(gitDir), "refs/hanko/issues/x.lock"), "")

  expect(await advanceRef({ cwd, ref, commit, parent: null })).toBeInstanceOf(GitError)
})
