import { expect, test } from "bun:test"
import type { MergeJob } from "@hanko/api/types"
import { toMergeNotes } from "@/merge/to-merge-notes"

const merged = { prId: "a1", status: "merged" as const, mergeSha: "m", reason: null, warning: null }

function job(outcomes: MergeJob["outcomes"], warnings: ReadonlyArray<string>): MergeJob {
  const prIds = outcomes.map((outcome) => outcome.prId)
  return { id: "j", repo: "/r", prIds, status: "done", outcomes, warnings }
}

test("全部そのまま入ったら何も出さない", () => {
  expect(toMergeNotes(job([merged], []), { a1: "ログイン" })).toEqual([])
})

test("止まった PR は題名と理由を、題名が分からなければ ID の頭を出す", () => {
  const stopped = {
    prId: "b2bbbbbbbb",
    status: "stopped" as const,
    mergeSha: null,
    reason: "衝突",
    warning: null,
  }

  expect(toMergeNotes(job([merged, stopped], []), {})).toEqual(["b2bbbbb: 止めた: 衝突"])
})

test("入ったが注意があるものと、まとめての警告も出す", () => {
  const warned = { ...merged, warning: "Issue を閉じられなかった" }

  expect(toMergeNotes(job([warned], ["送れなかった"]), { a1: "ログイン" })).toEqual([
    "ログイン: 入った: Issue を閉じられなかった",
    "送れなかった",
  ])
})

test("結果の無いまま終わった PR は「入らなかった」と出す", () => {
  const cut = { ...job([merged], ["途中で止まった"]), prIds: ["a1", "b2"] }

  expect(toMergeNotes(cut, { b2: "検索" })).toEqual(["検索: 入らなかった", "途中で止まった"])
})
