import { expect, test } from "bun:test"
import { createIssue } from "@hanko/core/issue/create-issue"
import { makeTempRepo } from "@hanko/core/test/make-temp-repo"
import { createApp } from "#/create-app"
import { makeApiContext } from "#/test/make-api-context"
import { makeTestClient } from "#/test/make-test-client"

test("Issue の一覧と詳細を返し、無い Issue は 400", async () => {
  const cwd = await makeTempRepo()
  const author = { name: "A", email: "a@example.com" }
  const issueId = String(await createIssue({ cwd, author, title: "題", body: "" }))
  const issues = makeTestClient(createApp(await makeApiContext([cwd]))).api.issues
  const listed = await (await issues.$get({ query: { repo: cwd } })).json()
  const detail = await (await issues.detail.$get({ query: { repo: cwd, id: issueId } })).json()

  expect("issues" in listed ? listed.issues : null).toMatchObject([{ title: "題" }])
  expect("issue" in detail ? detail.issue : null).toMatchObject({ title: "題" })
  expect((await issues.detail.$get({ query: { repo: cwd, id: "f".repeat(32) } })).status).toBe(400)
})
