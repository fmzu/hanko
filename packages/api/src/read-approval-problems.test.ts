import { expect, test } from "bun:test"
import { makeMergeRepo } from "@hanko/core/test/make-merge-repo"
import { pickPr } from "@hanko/core/test/pick-pr"
import { readApprovalProblems } from "#/read-approval-problems"

test("確認が通った開いている PR は理由なし、通っていなければ理由を出す", async () => {
  const passed = await makeMergeRepo({
    testScript: "process.exit(0)",
    mainFiles: {},
    branches: { a: { "a.txt": "a" } },
  })
  const failed = await makeMergeRepo({
    testScript: "process.exit(1)",
    mainFiles: {},
    branches: { a: { "a.txt": "a" } },
  })

  expect(
    await readApprovalProblems({ cwd: passed.cwd, remote: "origin", pr: pickPr(passed.prs, "a") }),
  ).toEqual([])
  expect(
    await readApprovalProblems({ cwd: failed.cwd, remote: "origin", pr: pickPr(failed.prs, "a") }),
  ).not.toEqual([])
})

test("開いていない PR は承認を考えないので空", async () => {
  const repo = await makeMergeRepo({
    testScript: "process.exit(1)",
    mainFiles: {},
    branches: { a: { "a.txt": "a" } },
  })
  const closed = { ...pickPr(repo.prs, "a"), state: "closed" as const }

  expect(await readApprovalProblems({ cwd: repo.cwd, remote: "origin", pr: closed })).toEqual([])
})
