import { expect, test } from "bun:test"
import { getResultDir } from "#/check/get-result-dir"
import { makeTempRepo } from "#/test/make-temp-repo"

test("PR の ID と head ごとのフォルダ", async () => {
  const cwd = await makeTempRepo()
  const dir = await getResultDir({ cwd, prId: "a".repeat(32), headSha: "1".repeat(40) })

  expect(String(dir).replaceAll("\\", "/")).toEndWith(
    `/hanko/checks/${"a".repeat(32)}/${"1".repeat(40)}`,
  )
})

test("形の違う ID や SHA ではフォルダを作らせない（../ などで外に出さない）", async () => {
  const cwd = await makeTempRepo()

  expect(await getResultDir({ cwd, prId: "../x", headSha: "1".repeat(40) })).toBeInstanceOf(Error)
  expect(await getResultDir({ cwd, prId: "a".repeat(32), headSha: "../../x" })).toBeInstanceOf(
    Error,
  )
})
