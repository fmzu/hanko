import { expect, test } from "bun:test"
import { mergePrs } from "#/merge/merge-prs"
import { getPr } from "#/pr/get-pr"
import { gitText } from "#/git/git-text"
import { makeMergeRepo } from "#/test/make-merge-repo"

const author = { name: "人", email: "person@example.com" }
const pass = "process.exit(0)"

/** テスト用に、ブランチの名前から PR の ID を引く */
function prIdOf(prs: Map<string, { id: string }>, name: string): string {
  return String(prs.get(name)?.id)
}

test("1件ずつは衝突しない A・B を選んだ順に入れ、A を入れたあとの B で止まり、C は試さない", async () => {
  const repo = await makeMergeRepo({
    testScript: pass,
    mainFiles: { "x.txt": "1\n" },
    branches: { a: { "x.txt": "a\n" }, b: { "x.txt": "b\n" }, c: { "c.txt": "c" } },
  })
  const prIds = ["a", "b", "c"].map((name) => prIdOf(repo.prs, name))
  const seen: Array<string> = []
  const report = await mergePrs({
    cwd: repo.cwd,
    remote: "origin",
    author,
    prIds,
    onOutcome: (outcome) => seen.push(outcome.status),
  })
  const outcomes = report.outcomes

  expect(outcomes.map((outcome) => outcome.status)).toEqual(["merged", "stopped", "skipped"])
  expect(seen).toEqual(["merged", "stopped", "skipped"])
  expect(report.warnings).toEqual([])
  expect(outcomes[1]?.reason).toContain("衝突")
  expect(await getPr({ cwd: repo.cwd, prId: prIds[0] ?? "" })).toMatchObject({
    state: "merged",
    mergedSha: outcomes[0]?.mergeSha,
  })
  expect(await getPr({ cwd: repo.cwd, prId: prIds[1] ?? "" })).toMatchObject({ state: "open" })
  expect(
    await gitText({ cwd: repo.remotePath, args: ["rev-parse", "refs/heads/main"], input: null }),
  ).toBe(String(outcomes[0]?.mergeSha))
})

test("合わせたあとにテストが通らなければ止め、入れ先へは送らない", async () => {
  const repo = await makeMergeRepo({
    testScript:
      "const fs = require('fs'); process.exit(fs.existsSync('a.txt') && fs.existsSync('b.txt') ? 1 : 0)",
    mainFiles: {},
    branches: { a: { "a.txt": "a" }, b: { "b.txt": "b" } },
  })
  const prIds = ["a", "b"].map((name) => prIdOf(repo.prs, name))
  const report = await mergePrs({
    cwd: repo.cwd,
    remote: "origin",
    author,
    prIds,
    onOutcome: () => null,
  })
  const outcomes = report.outcomes

  expect(outcomes.map((outcome) => outcome.status)).toEqual(["merged", "stopped"])
  expect(outcomes[1]?.reason).toBe("合わせたあとのテストが通らない: failed")
  expect(
    await gitText({ cwd: repo.remotePath, args: ["rev-parse", "refs/heads/main"], input: null }),
  ).toBe(String(outcomes[0]?.mergeSha))
})

test("確認が通っていない PR は入れない", async () => {
  const repo = await makeMergeRepo({
    testScript: "process.exit(require('fs').existsSync('bad.txt') ? 1 : 0)",
    mainFiles: {},
    branches: { bad: { "bad.txt": "x" } },
  })
  const report = await mergePrs({
    cwd: repo.cwd,
    remote: "origin",
    author,
    prIds: [prIdOf(repo.prs, "bad")],
    onOutcome: () => null,
  })
  const outcomes = report.outcomes

  expect(outcomes[0]).toMatchObject({ status: "stopped" })
  expect(outcomes[0]?.reason).toContain("確認に通っていない（不合格）")
})
