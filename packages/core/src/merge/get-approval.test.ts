import { expect, test } from "bun:test"
import { getApproval } from "#/merge/get-approval"
import { gitText } from "#/git/git-text"
import { commitFiles } from "#/test/commit-files"
import { makeMergeRepo } from "#/test/make-merge-repo"

test("確認に合格し、衝突しない開いた PR は承認できる", async () => {
  const repo = await makeMergeRepo({
    testScript: "process.exit(0)",
    mainFiles: {},
    branches: { a: { "a.txt": "a" } },
  })
  const pr = repo.prs.get("a")

  if (pr === undefined) {
    throw new Error("PR が無い")
  }

  expect(await getApproval({ cwd: repo.cwd, remote: "origin", pr })).toMatchObject({
    prId: pr.id,
    headSha: pr.headSha,
    problems: [],
  })
  expect(
    (await getApproval({ cwd: repo.cwd, remote: "origin", pr: { ...pr, state: "closed" } }))
      .problems,
  ).toEqual([{ kind: "closed", message: "PR は開いていない（closed）" }])
})

test("head が動いてまだ記録・確認していなければ、承認できない", async () => {
  const repo = await makeMergeRepo({
    testScript: "process.exit(0)",
    mainFiles: {},
    branches: { a: { "a.txt": "a" } },
  })
  const pr = repo.prs.get("a")

  if (pr === undefined) {
    throw new Error("PR が無い")
  }

  await commitFiles(repo.cwd, { "a2.txt": "a" })
  await gitText({ cwd: repo.cwd, args: ["push", "--quiet", "origin", "a"], input: null })

  const problems = (await getApproval({ cwd: repo.cwd, remote: "origin", pr })).problems

  expect(problems[0]?.message).toContain("head の動きをまだ記録していない")
  expect(problems[1]?.message).toContain("確認がまだ流れていない")
  expect(problems.map((problem) => problem.kind)).toEqual(["waiting", "waiting"])
})

test("入れ先の確認の設定（.hanko/）が変わっていれば、流し直すまで承認できない", async () => {
  const repo = await makeMergeRepo({
    testScript: "process.exit(0)",
    mainFiles: {},
    branches: { a: { "a.txt": "a" } },
  })
  const pr = repo.prs.get("a")

  if (pr === undefined) {
    throw new Error("PR が無い")
  }

  await gitText({ cwd: repo.cwd, args: ["switch", "--quiet", "main"], input: null })
  await commitFiles(repo.cwd, { ".hanko/setup.txt": "変える" })
  await gitText({ cwd: repo.cwd, args: ["push", "--quiet", "origin", "main"], input: null })

  expect((await getApproval({ cwd: repo.cwd, remote: "origin", pr })).problems).toEqual([
    {
      kind: "waiting",
      message: "入れ先の確認の設定（.hanko/）が変わった（次の見回りで流し直すのを待つ）",
    },
  ])
})
