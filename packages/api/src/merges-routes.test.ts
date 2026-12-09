import { expect, test } from "bun:test"
import { makeMergeRepo } from "@hanko/core/test/make-merge-repo"
import { pickPr } from "@hanko/core/test/pick-pr"
import { createApp } from "#/create-app"
import { makeApiContext } from "#/test/make-api-context"
import { makeTestClient } from "#/test/make-test-client"
import { waitMergeJob } from "#/test/wait-merge-job"

test("まとめてマージを始めて ID で進み具合を読み、登録していないリポジトリ・無い ID は断る", async () => {
  const repo = await makeMergeRepo({
    testScript: "process.exit(0)",
    mainFiles: {},
    branches: { a: { "a.txt": "a" } },
  })
  const context = await makeApiContext([repo.cwd])
  const merges = makeTestClient(createApp(context)).api.merges
  const prIds = [pickPr(repo.prs, "a").id]
  const started = await (await merges.$post({ json: { repo: repo.cwd, prIds } })).json()
  const id = "job" in started ? started.job.id : ""

  await waitMergeJob(context.jobs, id)

  const read = await (await merges[":id"].$get({ param: { id } })).json()

  expect("job" in read ? read.job : null).toMatchObject({
    status: "done",
    outcomes: [{ status: "merged" }],
  })
  expect((await merges.$post({ json: { repo: "/etc", prIds } })).status).toBe(400)
  expect((await merges[":id"].$get({ param: { id: "nothing" } })).status).toBe(404)
})
