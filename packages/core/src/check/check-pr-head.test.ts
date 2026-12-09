import { expect, test } from "bun:test"
import { checkPrHead } from "#/check/check-pr-head"
import { getResultDir } from "#/check/get-result-dir"
import { readCheckResult } from "#/check/read-check-result"
import { gitText } from "#/git/git-text"
import { makeCheckedRepo } from "#/test/make-checked-repo"

test("PR の head の中身で確認を流し、結果を残す", async () => {
  const repo = await makeCheckedRepo({ "ok.txt": "ok" })
  const result = await checkPrHead({
    cwd: repo.cwd,
    remote: "origin",
    pr: repo.pr,
    headSha: repo.pr.headSha,
  })
  const resultDir = String(
    await getResultDir({ cwd: repo.cwd, prId: repo.pr.id, headSha: repo.pr.headSha }),
  )

  expect(result).toMatchObject({ status: "passed", marks: { touchesTests: false } })
  expect(result instanceof Error ? null : result.runs.map((run) => [run.name, run.passed])).toEqual(
    [["ok がある", true]],
  )
  expect(await readCheckResult(resultDir)).toEqual(result instanceof Error ? null : result)
})

test("確認が落ちれば不合格", async () => {
  const repo = await makeCheckedRepo({ "other.txt": "x" })

  expect(
    await checkPrHead({ cwd: repo.cwd, remote: "origin", pr: repo.pr, headSha: repo.pr.headSha }),
  ).toMatchObject({ status: "failed" })
})

test("PR の側で設定を書きかえても、入れ先の設定で流す", async () => {
  const repo = await makeCheckedRepo({
    ".hanko/checks.json": JSON.stringify({
      checks: [{ name: "すり抜け", kind: "test", command: ["git", "--version"] }],
    }),
  })
  const result = await checkPrHead({
    cwd: repo.cwd,
    remote: "origin",
    pr: repo.pr,
    headSha: repo.pr.headSha,
  })

  expect(result).toMatchObject({ status: "failed", marks: { touchesCheckConfig: true } })
  expect(result instanceof Error ? null : result.runs.map((run) => run.name)).toEqual(["ok がある"])
})

test("入れ先に設定が無ければ no_config", async () => {
  const repo = await makeCheckedRepo({ "ok.txt": "ok" })
  const emptyTree = await gitText({
    cwd: repo.cwd,
    args: ["hash-object", "-t", "tree", "--stdin", "-w"],
    input: "",
  })
  const bareTarget = await gitText({
    cwd: repo.cwd,
    args: ["commit-tree", String(emptyTree), "-m", "設定なし"],
    input: null,
  })

  await gitText({
    cwd: repo.cwd,
    args: ["update-ref", "refs/remotes/origin/main", String(bareTarget)],
    input: null,
  })

  expect(
    await checkPrHead({ cwd: repo.cwd, remote: "origin", pr: repo.pr, headSha: repo.pr.headSha }),
  ).toMatchObject({ status: "no_config", runs: [] })
})
