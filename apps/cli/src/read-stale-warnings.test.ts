import { expect, test } from "bun:test"
import { makeCheckedRepo } from "@hanko/core/test/make-checked-repo"
import { makeTempRepo } from "@hanko/core/test/make-temp-repo"
import { sampleCheckResult } from "@hanko/core/test/sample-check-result"
import { readStaleWarnings } from "@/read-stale-warnings"

test("結果を流したときと入れ先の .hanko が違えば、古いと知らせる", async () => {
  const repo = await makeCheckedRepo({})
  const warnings = await readStaleWarnings(repo.cwd, repo.pr, {
    dir: "/x",
    result: sampleCheckResult(),
  })

  expect(warnings[0]).toContain("この確認の結果は古い")
})

test("結果が無い・確かめられないときは何も出さない", async () => {
  const repo = await makeCheckedRepo({})
  const cwd = await makeTempRepo()

  expect(await readStaleWarnings(repo.cwd, repo.pr, { dir: "/x", result: null })).toEqual([])
  expect(await readStaleWarnings(cwd, repo.pr, { dir: "/x", result: sampleCheckResult() })).toEqual(
    [],
  )
})
