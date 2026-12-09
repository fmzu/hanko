import { expect, test } from "bun:test"
import { getResultDir } from "#/check/get-result-dir"
import { readPrCheck } from "#/check/read-pr-check"
import { writeCheckResult } from "#/check/write-check-result"
import { makeTempRepo } from "#/test/make-temp-repo"
import { sampleCheckResult } from "#/test/sample-check-result"

test("まだ流していなければ result は null で、場所は返す", async () => {
  const cwd = await makeTempRepo()
  const check = await readPrCheck({ cwd, prId: "a".repeat(32), headSha: "1".repeat(40) })

  expect(check).toEqual({
    dir: String(await getResultDir({ cwd, prId: "a".repeat(32), headSha: "1".repeat(40) })),
    result: null,
  })
})

test("書いた結果を読む", async () => {
  const cwd = await makeTempRepo()
  const props = { cwd, prId: "a".repeat(32), headSha: "1".repeat(40) }
  await writeCheckResult(String(await getResultDir(props)), sampleCheckResult())
  const check = await readPrCheck(props)

  if (check instanceof Error) {
    throw check
  }

  expect(check.result).toEqual(sampleCheckResult())
})

test("ID や SHA の形が違えばエラー", async () => {
  const cwd = await makeTempRepo()

  expect(await readPrCheck({ cwd, prId: "../x", headSha: "1".repeat(40) })).toBeInstanceOf(Error)
})
