import { expect, test } from "bun:test"
import { listIssues } from "#/issue/list-issues"
import { createIssue } from "#/issue/create-issue"
import { gitText } from "#/git/git-text"
import { makeTempRepo } from "#/test/make-temp-repo"

const author = { name: "A", email: "a@example.com" }

test("作った日時の新しい順に返す", async () => {
  const cwd = await makeTempRepo()

  await createIssue({ cwd, author, title: "古い", body: "" })
  await Bun.sleep(5)
  await createIssue({ cwd, author, title: "新しい", body: "" })

  const listed = await listIssues(cwd)

  expect(listed instanceof Error ? null : listed.issues.map((issue) => issue.title)).toEqual([
    "新しい",
    "古い",
  ])
})

test("読めない Issue は分けて返し、ほかの Issue は出す", async () => {
  const cwd = await makeTempRepo()

  await createIssue({ cwd, author, title: "読める", body: "" })

  const emptyTree = await gitText({
    cwd,
    args: ["hash-object", "-t", "tree", "--stdin", "-w"],
    input: "",
  })
  const broken = await gitText({
    cwd,
    args: ["commit-tree", String(emptyTree), "-m", "hanko: issue.created\n\n{}"],
    input: null,
  })
  const brokenId = "0".repeat(32)

  await gitText({
    cwd,
    args: ["update-ref", `refs/hanko/issues/${brokenId}`, String(broken)],
    input: null,
  })

  const listed = await listIssues(cwd)

  expect(listed instanceof Error ? null : listed.issues.map((issue) => issue.title)).toEqual([
    "読める",
  ])
  expect(
    listed instanceof Error ? null : listed.failures.map((failure) => failure.issueId),
  ).toEqual([brokenId])
})
