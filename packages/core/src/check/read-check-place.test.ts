import { expect, test } from "bun:test"
import { readCheckPlace } from "#/check/read-check-place"
import { makeCheckedRepo } from "#/test/make-checked-repo"

test("受け取り済みの入れ先の先頭と、PR と head ごとの結果のフォルダを返す", async () => {
  const repo = await makeCheckedRepo({})
  const place = await readCheckPlace({
    cwd: repo.cwd,
    remote: "origin",
    pr: repo.pr,
    headSha: repo.pr.headSha,
  })

  if (place instanceof Error) {
    throw place
  }

  expect(place.targetSha).toMatch(/^[0-9a-f]{40}$/)
  expect(place.resultDir).toContain(repo.pr.id)
  expect(place.resultDir).toContain(repo.pr.headSha)
})

test("入れ先のブランチを受け取っていなければ Error", async () => {
  const repo = await makeCheckedRepo({})
  const pr = { ...repo.pr, targetBranch: "develop" }

  expect(
    await readCheckPlace({ cwd: repo.cwd, remote: "origin", pr, headSha: repo.pr.headSha }),
  ).toBeInstanceOf(Error)
})
