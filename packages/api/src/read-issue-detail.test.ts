import { expect, test } from "bun:test"
import { createIssue } from "@hanko/core/issue/create-issue"
import { makeTempRepo } from "@hanko/core/test/make-temp-repo"
import { readIssueDetail } from "#/read-issue-detail"

test("手元の Issue を読み、無ければ「見つからない」の Error", async () => {
  const cwd = await makeTempRepo()
  const author = { name: "A", email: "a@example.com" }
  const issueId = String(await createIssue({ cwd, author, title: "題", body: "" }))

  expect(await readIssueDetail(cwd, issueId)).toMatchObject({ title: "題" })
  expect(String(await readIssueDetail(cwd, "f".repeat(32)))).toContain("見つからない")
  expect(await readIssueDetail(cwd, issueId.slice(0, 4))).toMatchObject({ title: "題" })
})
