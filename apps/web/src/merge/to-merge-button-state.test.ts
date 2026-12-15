import { expect, test } from "bun:test"
import type { MergeJob } from "@hanko/api/types"
import { toMergeButtonState } from "@/merge/to-merge-button-state"

const merged = { prId: "a1", status: "merged" as const, mergeSha: "m", reason: null, warning: null }
const stopped = { ...merged, status: "stopped" as const, reason: "衝突" }

function job(status: MergeJob["status"], outcomes: MergeJob["outcomes"]): MergeJob {
  return { id: "j", repo: "/r", prIds: ["a1"], status, outcomes, warnings: [] }
}

test("頼んでいる最中と、マージが走っている間は running", () => {
  expect(toMergeButtonState({ pending: true, started: null, prIds: ["a1"] })).toBe("running")
  expect(
    toMergeButtonState({ pending: false, started: { job: null, prIds: ["a1"] }, prIds: [] }),
  ).toBe("running")
  const running = { job: job("running", []), prIds: ["a1"] }
  expect(toMergeButtonState({ pending: false, started: running, prIds: [] })).toBe("running")
})

test("まだ始めていなければ idle", () => {
  expect(toMergeButtonState({ pending: false, started: null, prIds: ["a1"] })).toBe("idle")
})

test("全部入れば、選び直すまで merged", () => {
  const done = { job: job("done", [merged]), prIds: ["a1"] }

  expect(toMergeButtonState({ pending: false, started: done, prIds: [] })).toBe("merged")
  expect(toMergeButtonState({ pending: false, started: done, prIds: ["a1"] })).toBe("merged")
  expect(toMergeButtonState({ pending: false, started: done, prIds: ["b2"] })).toBe("idle")
})

test("止まった PR があれば merged にしない", () => {
  const done = { job: job("done", [merged, stopped]), prIds: ["a1"] }

  expect(toMergeButtonState({ pending: false, started: done, prIds: [] })).toBe("idle")
})
