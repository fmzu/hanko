import { expect, test } from "bun:test"
import { listRefs } from "#/store/list-refs"
import { writeEventCommit } from "#/store/write-event-commit"
import { gitText } from "#/git/git-text"
import { makeTempRepo } from "#/test/make-temp-repo"
import { sampleEvent } from "#/test/sample-event"

test("prefix で始まる ref だけを一覧にする", async () => {
  const cwd = await makeTempRepo()
  const commit = String(
    await writeEventCommit({
      cwd,
      parent: null,
      event: sampleEvent({ lamport: 1, email: "a@example.com", payload: { kind: "issue.closed" } }),
    }),
  )

  await gitText({ cwd, args: ["update-ref", "refs/hanko/issues/a", commit], input: null })
  await gitText({ cwd, args: ["update-ref", "refs/other/b", commit], input: null })

  expect(await listRefs({ cwd, prefix: "refs/hanko/" })).toEqual(
    new Map([["refs/hanko/issues/a", commit]]),
  )
})

test("1つも無ければ空", async () => {
  expect(await listRefs({ cwd: await makeTempRepo(), prefix: "refs/hanko/" })).toEqual(new Map())
})
