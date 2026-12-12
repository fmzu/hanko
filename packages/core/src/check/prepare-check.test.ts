import { expect, test } from "bun:test"
import { prepareCheck } from "#/check/prepare-check"
import { makeCheckedRepo } from "#/test/make-checked-repo"

test("入れ先の今の先頭と、その時点の設定・目印を読む", async () => {
  const repo = await makeCheckedRepo({
    "package.json": JSON.stringify({ scripts: { test: "true" } }),
  })
  const prepared = await prepareCheck({
    cwd: repo.cwd,
    remote: "origin",
    pr: repo.pr,
    headSha: repo.pr.headSha,
  })

  expect(prepared instanceof Error ? null : prepared.result).toMatchObject({
    status: "running",
    headSha: repo.pr.headSha,
    marks: { touchesScripts: true },
  })
  expect(prepared instanceof Error ? null : prepared.result.configTree).toMatch(/^[0-9a-f]{40}$/)
  expect(prepared instanceof Error ? null : prepared.config?.checks.length).toBe(1)
})

test("入れ先のブランチを受け取っていなければ Error", async () => {
  const repo = await makeCheckedRepo({})

  expect(
    await prepareCheck({
      cwd: repo.cwd,
      remote: "origin",
      pr: { ...repo.pr, targetBranch: "develop" },
      headSha: repo.pr.headSha,
    }),
  ).toBeInstanceOf(Error)
})
