import { expect, test } from "bun:test"
import type { MergeJob } from "@hanko/api/types"
import { toMergeButtonState } from "@/merge/to-merge-button-state"

const merged = { prId: "a1", status: "merged" as const, mergeSha: "m", reason: null, warning: null }
const stopped = { ...merged, prId: "b2", status: "stopped" as const, reason: "衝突" }

function started(status: MergeJob["status"], outcomes: MergeJob["outcomes"]) {
  const prIds = ["a1", "b2"].slice(0, Math.max(outcomes.length, 1))
  const job: MergeJob = { id: "j", repo: "/r", prIds, status, outcomes, warnings: [] }
  return { job, prIds, failed: false }
}

test("頼んでいる最中と、マージが走っている間は running", () => {
  expect(toMergeButtonState({ pending: true, started: null, prIds: ["a1"] })).toBe("running")
  const waiting = { job: null, prIds: ["a1"], failed: false }
  expect(toMergeButtonState({ pending: false, started: waiting, prIds: [] })).toBe("running")
  expect(toMergeButtonState({ pending: false, started: started("running", []), prIds: [] })).toBe(
    "running",
  )
})

test("まだ始めていなければ idle", () => {
  expect(toMergeButtonState({ pending: false, started: null, prIds: ["a1"] })).toBe("idle")
})

test("全部入れば、選び直すまで merged", () => {
  const done = started("done", [merged])

  expect(toMergeButtonState({ pending: false, started: done, prIds: [] })).toBe("merged")
  expect(toMergeButtonState({ pending: false, started: done, prIds: ["a1"] })).toBe("merged")
  expect(toMergeButtonState({ pending: false, started: done, prIds: ["b2"] })).toBe("idle")
})

test("止まった PR があれば merged にしない", () => {
  const done = started("done", [merged, stopped])

  expect(toMergeButtonState({ pending: false, started: done, prIds: [] })).toBe("idle")
})

test("結果が頼んだ数に足りないまま終わったら merged にしない", () => {
  const done = started("done", [merged])
  const short = { ...done, job: { ...done.job, prIds: ["a1", "b2"] } }

  expect(toMergeButtonState({ pending: false, started: short, prIds: [] })).toBe("idle")
})

test("進み具合を読めなければ idle に戻す（serve を立ち上げ直したときなど）", () => {
  const lost = { job: null, prIds: ["a1"], failed: true }

  expect(toMergeButtonState({ pending: false, started: lost, prIds: [] })).toBe("idle")
})
