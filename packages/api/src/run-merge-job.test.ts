import { expect, test } from "bun:test"
import { gitText } from "@hanko/core/git/git-text"
import { makeMergeRepo } from "@hanko/core/test/make-merge-repo"
import { pickPr } from "@hanko/core/test/pick-pr"
import { runMergeJob } from "#/run-merge-job"
import { addMergeJob } from "#/test/add-merge-job"
import { makeApiContext } from "#/test/make-api-context"

test("マージし終えたら done にする", async () => {
  const repo = await makeMergeRepo({
    testScript: "process.exit(0)",
    mainFiles: {},
    branches: { a: { "a.txt": "a" } },
  })
  const context = await makeApiContext([repo.cwd])
  const prId = pickPr(repo.prs, "a").id
  const job = addMergeJob(context.jobs, repo.cwd, [prId])

  await runMergeJob(context, job)

  expect(context.jobs.get(job.id)).toMatchObject({
    status: "done",
    outcomes: [{ prId, status: "merged" }],
    warnings: [],
  })
})

test("git の user.name が無ければ、マージせずに注意を出して done にする", async () => {
  const repo = await makeMergeRepo({
    testScript: "process.exit(0)",
    mainFiles: {},
    branches: { a: { "a.txt": "a" } },
  })
  const context = await makeApiContext([repo.cwd])
  const job = addMergeJob(context.jobs, repo.cwd, [pickPr(repo.prs, "a").id])

  await gitText({ cwd: repo.cwd, args: ["config", "user.name", ""], input: null })
  await runMergeJob(context, job)

  expect(context.jobs.get(job.id)).toMatchObject({
    status: "done",
    outcomes: [],
    warnings: ["git の user.name と user.email を設定してください"],
  })
})
