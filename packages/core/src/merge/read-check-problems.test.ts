import { expect, test } from "bun:test"
import { gitText } from "#/git/git-text"
import { readCheckProblems } from "#/merge/read-check-problems"
import { commitFiles } from "#/test/commit-files"
import { makeMergeRepo } from "#/test/make-merge-repo"
import { pickPr } from "#/test/pick-pr"

test("合格した新しい結果なら空。無い・読めない・設定が変わった（無い入れ先も、安全側でこちら）はそれぞれの理由", async () => {
  const repo = await makeMergeRepo({
    testScript: "process.exit(0)",
    mainFiles: {},
    branches: { a: { "a.txt": "a" } },
  })
  const pr = pickPr(repo.prs, "a")
  const main = String(await gitText({ cwd: repo.cwd, args: ["rev-parse", "main"], input: null }))
  const base = { cwd: repo.cwd, pr }

  await gitText({ cwd: repo.cwd, args: ["switch", "--quiet", "main"], input: null })
  await commitFiles(repo.cwd, { ".hanko/setup.txt": "変える" })

  const changed = String(await gitText({ cwd: repo.cwd, args: ["rev-parse", "HEAD"], input: null }))

  expect(await readCheckProblems({ ...base, headSha: pr.headSha, targetSha: main })).toEqual([])
  expect(await readCheckProblems({ ...base, headSha: main, targetSha: main })).toEqual([
    { kind: "waiting", message: "確認がまだ流れていない（serve の見回りを待つ）" },
  ])
  expect(
    (await readCheckProblems({ ...base, headSha: "x", targetSha: main }))[0]?.message,
  ).toContain("確認の結果を読めない")
  expect(await readCheckProblems({ ...base, headSha: pr.headSha, targetSha: changed })).toEqual([
    {
      kind: "waiting",
      message: "入れ先の確認の設定（.hanko/）が変わった（次の見回りで流し直すのを待つ）",
    },
  ])
  expect(
    await readCheckProblems({ ...base, headSha: pr.headSha, targetSha: "f".repeat(40) }),
  ).toEqual([
    {
      kind: "waiting",
      message: "入れ先の確認の設定（.hanko/）が変わった（次の見回りで流し直すのを待つ）",
    },
  ])
})
