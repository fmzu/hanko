import { expect, test } from "bun:test"
import { writeEventCommit } from "#/store/write-event-commit"
import { GitError } from "#/git/git-error"
import { gitText } from "#/git/git-text"
import { makeTempRepo } from "#/test/make-temp-repo"
import { sampleEvent } from "#/test/sample-event"

const event = sampleEvent({ lamport: 1, email: "a@example.com", payload: { kind: "issue.closed" } })

test("親の無いコミットに出来事が入り、ファイルは空", async () => {
  const cwd = await makeTempRepo()
  const commit = String(await writeEventCommit({ cwd, parent: null, event }))

  expect(await gitText({ cwd, args: ["log", "--format=%b", commit], input: null })).toBe(
    JSON.stringify(event),
  )
  expect(await gitText({ cwd, args: ["ls-tree", commit], input: null })).toBe("")
})

test("親を指定するとつながる", async () => {
  const cwd = await makeTempRepo()
  const parent = String(await writeEventCommit({ cwd, parent: null, event }))
  const child = String(await writeEventCommit({ cwd, parent, event }))

  expect(await gitText({ cwd, args: ["rev-parse", `${child}^`], input: null })).toBe(parent)
})

test("無い親を指定すると GitError", async () => {
  const cwd = await makeTempRepo()

  expect(await writeEventCommit({ cwd, parent: "0".repeat(40), event })).toBeInstanceOf(GitError)
})
