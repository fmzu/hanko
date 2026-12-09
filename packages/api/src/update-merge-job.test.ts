import { expect, test } from "bun:test"
import type { MergeJob } from "#/types"
import { updateMergeJob } from "#/update-merge-job"

test("ある ID だけ書きかえ、無い ID は何もしない", () => {
  const job: MergeJob = {
    id: "1",
    repo: "/a",
    prIds: [],
    status: "running",
    outcomes: [],
    warnings: [],
  }
  const jobs = new Map([["1", job]])

  updateMergeJob(jobs, "1", (current) => ({ ...current, status: "done" }))
  updateMergeJob(jobs, "2", (current) => ({ ...current, status: "done" }))

  expect(jobs.get("1")?.status).toBe("done")
  expect(jobs.has("2")).toBe(false)
})
