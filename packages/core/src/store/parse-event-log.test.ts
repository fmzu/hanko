import { expect, test } from "bun:test"
import { parseEventLog } from "#/store/parse-event-log"
import { sampleEvent } from "#/test/sample-event"

const closed = { kind: "issue.closed" as const }
const first = sampleEvent({ lamport: 1, email: "a@example.com", payload: closed })
const second = sampleEvent({ lamport: 2, email: "a@example.com", payload: closed })

test("記録ごとに出来事を取り出し、順に並べる", () => {
  const log = `bbb\n${JSON.stringify(second)}\n\x00aaa\n${JSON.stringify(first)}\n`

  expect(parseEventLog(log)).toEqual({ events: [first, second], invalidCommits: [] })
})

test("形の違うコミットは飛ばして SHA を残す", () => {
  const log = `aaa\nnot json\n\x00bbb\n${JSON.stringify(second)}`

  expect(parseEventLog(log)).toEqual({ events: [second], invalidCommits: ["aaa"] })
})

test("本文に区切りに似た文字があっても、1コミットから出来事を増やせない", () => {
  const forged = `aaa\nhanko\x1ebbb\n${JSON.stringify(first)}`

  expect(parseEventLog(forged)).toEqual({ events: [], invalidCommits: ["aaa"] })
})

test("同じ ID の出来事は、SHA が小さいコミットのほうを採る", () => {
  const changed = { ...first, lamport: 9 }
  const forward = `bbb\n${JSON.stringify(changed)}\x00aaa\n${JSON.stringify(first)}`
  const backward = `aaa\n${JSON.stringify(first)}\x00bbb\n${JSON.stringify(changed)}`

  expect(parseEventLog(forward).events).toEqual([first])
  expect(parseEventLog(backward).events).toEqual([first])
})

test("空の出力なら何も無い", () => {
  expect(parseEventLog("")).toEqual({ events: [], invalidCommits: [] })
})
