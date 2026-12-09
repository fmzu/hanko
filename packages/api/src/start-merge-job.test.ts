import { expect, test } from "bun:test"
import { getPr } from "@hanko/core/pr/get-pr"
import { makeMergeRepo } from "@hanko/core/test/make-merge-repo"
import { pickPr } from "@hanko/core/test/pick-pr"
import { startMergeJob } from "#/start-merge-job"
import { makeApiContext } from "#/test/make-api-context"
import { waitMergeJob } from "#/test/wait-merge-job"

test("すぐに running で返し、1件ずつ進み具合に足して done にする", async () => {
  const repo = await makeMergeRepo({
    testScript: "process.exit(0)",
    mainFiles: {},
    branches: { a: { "a.txt": "a" } },
  })
  const context = await makeApiContext([repo.cwd])
  const prId = pickPr(repo.prs, "a").id
  const started = startMergeJob(context, repo.cwd, [prId])

  expect(started.status).toBe("running")

  const done = await waitMergeJob(context.jobs, started.id)

  expect(done.outcomes).toMatchObject([{ prId, status: "merged" }])
  expect(await getPr({ cwd: repo.cwd, prId })).toMatchObject({ state: "merged" })
})
