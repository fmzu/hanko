import { expect, test } from "bun:test"
import { getEventsAt } from "#/store/get-events-at"
import { writeEventCommit } from "#/store/write-event-commit"
import { gitText } from "#/git/git-text"
import { GitError } from "#/git/git-error"
import { makeTempRepo } from "#/test/make-temp-repo"
import { sampleEvent } from "#/test/sample-event"

const created = sampleEvent({
  lamport: 1,
  email: "a@example.com",
  payload: { kind: "issue.created", title: "café と日本語", body: "" },
})

test("commit が null なら空", async () => {
  const cwd = await makeTempRepo()

  expect(await getEventsAt({ cwd, commit: null })).toEqual({ events: [], invalidCommits: [] })
})

test("コミットからたどれる出来事を読む", async () => {
  const cwd = await makeTempRepo()
  const commit = String(await writeEventCommit({ cwd, parent: null, event: created }))

  expect(await getEventsAt({ cwd, commit })).toEqual({ events: [created], invalidCommits: [] })
})

test("書く側の文字コードの設定が UTF-8 でなくても、化けずに読める", async () => {
  const cwd = await makeTempRepo()

  await gitText({ cwd, args: ["config", "i18n.commitEncoding", "ISO-8859-1"], input: null })

  const commit = String(await writeEventCommit({ cwd, parent: null, event: created }))

  await gitText({ cwd, args: ["config", "--unset", "i18n.commitEncoding"], input: null })

  expect(await getEventsAt({ cwd, commit })).toEqual({ events: [created], invalidCommits: [] })
})

test("読む側の出力の文字コードの設定が UTF-8 でなくても、化けずに読める", async () => {
  const cwd = await makeTempRepo()
  // 日本語が入ると git は変換をあきらめてそのまま出すので、変換できる文字だけにする
  const latin = sampleEvent({
    lamport: 1,
    email: "a@example.com",
    payload: { kind: "issue.created", title: "café", body: "" },
  })
  const commit = String(await writeEventCommit({ cwd, parent: null, event: latin }))

  await gitText({ cwd, args: ["config", "i18n.logOutputEncoding", "ISO-8859-1"], input: null })

  expect(await getEventsAt({ cwd, commit })).toEqual({ events: [latin], invalidCommits: [] })
})

test("無いコミットなら GitError", async () => {
  const cwd = await makeTempRepo()

  expect(await getEventsAt({ cwd, commit: "0".repeat(40) })).toBeInstanceOf(GitError)
})
