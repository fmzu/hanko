import { expect, test } from "bun:test"
import { waitMergeJob } from "#/test/wait-merge-job"
import type { MergeJob } from "#/types"

test("done になったら返す", async () => {
  const job: MergeJob = {
    id: "1",
    repo: "/a",
    prIds: [],
    status: "running",
    outcomes: [],
    warnings: [],
  }
  const jobs = new Map([["1", job]])

  setTimeout(() => jobs.set("1", { ...job, status: "done" }), 60)

  expect((await waitMergeJob(jobs, "1")).status).toBe("done")
})
