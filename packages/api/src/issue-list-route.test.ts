import { expect, test } from "bun:test"
import { createIssue } from "@hanko/core/issue/create-issue"
import { makeTempRepo } from "@hanko/core/test/make-temp-repo"
import { issueListRoute } from "#/issue-list-route"
import { makeApiContext } from "#/test/make-api-context"

test("登録したリポジトリの Issue を返し、登録していなければ 400", async () => {
  const cwd = await makeTempRepo()
  await createIssue({ cwd, author: { name: "A", email: "a@example.com" }, title: "題", body: "" })
  const route = issueListRoute(await makeApiContext([cwd]))

  const listed = await route.request(`/?repo=${encodeURIComponent(cwd)}`)

  expect(await listed.json()).toMatchObject({ issues: [{ title: "題" }], failures: [] })
  expect((await route.request("/?repo=%2Fetc")).status).toBe(400)
})
