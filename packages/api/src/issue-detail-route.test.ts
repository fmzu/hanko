import { expect, test } from "bun:test"
import { createIssue } from "@hanko/core/issue/create-issue"
import { makeTempRepo } from "@hanko/core/test/make-temp-repo"
import { issueDetailRoute } from "#/issue-detail-route"
import { makeApiContext } from "#/test/make-api-context"

test("Issue を1件返し、無い Issue は 400", async () => {
  const cwd = await makeTempRepo()
  const author = { name: "A", email: "a@example.com" }
  const issueId = String(await createIssue({ cwd, author, title: "題", body: "" }))
  const route = issueDetailRoute(await makeApiContext([cwd]))
  const repo = encodeURIComponent(cwd)

  expect(await (await route.request(`/detail?repo=${repo}&id=${issueId}`)).json()).toMatchObject({
    issue: { title: "題" },
  })
  expect((await route.request(`/detail?repo=${repo}&id=${"f".repeat(32)}`)).status).toBe(400)
})
