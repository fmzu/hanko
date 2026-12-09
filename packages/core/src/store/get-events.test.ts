import { expect, test } from "bun:test"
import { getEvents } from "#/store/get-events"
import { writeEventCommit } from "#/store/write-event-commit"
import { gitText } from "#/git/git-text"
import { makeTempRepo } from "#/test/make-temp-repo"
import { sampleEvent } from "#/test/sample-event"

const created = sampleEvent({
  lamport: 1,
  email: "a@example.com",
  payload: { kind: "issue.created", title: "題", body: "" },
})
const fromBob = sampleEvent({
  lamport: 2,
  email: "b@example.com",
  payload: { kind: "comment.added", body: "B" },
})
const fromAlice = sampleEvent({
  lamport: 2,
  email: "a@example.com",
  payload: { kind: "comment.added", body: "A" },
})

test("無い ref なら出来事は空", async () => {
  const cwd = await makeTempRepo()

  expect(await getEvents({ cwd, ref: "refs/hanko/issues/none" })).toEqual({
    events: [],
    invalidCommits: [],
  })
})

test("分かれてつながった枝の出来事も読み、つなぎ方によらず同じ順に並べる", async () => {
  const cwd = await makeTempRepo()
  const base = String(await writeEventCommit({ cwd, parent: null, event: created }))
  const bob = String(await writeEventCommit({ cwd, parent: base, event: fromBob }))
  const alice = String(await writeEventCommit({ cwd, parent: base, event: fromAlice }))
  const tree = await gitText({ cwd, args: ["mktree"], input: "" })
  const merge = await gitText({
    cwd,
    args: ["commit-tree", String(tree), "-p", bob, "-p", alice],
    input: "hanko: merge\n",
  })

  await gitText({ cwd, args: ["update-ref", "refs/hanko/issues/x", String(merge)], input: null })

  expect(await getEvents({ cwd, ref: "refs/hanko/issues/x" })).toEqual({
    events: [created, fromAlice, fromBob],
    invalidCommits: [],
  })
})
