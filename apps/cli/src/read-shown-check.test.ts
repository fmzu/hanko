import { expect, test } from "bun:test"
import { makeTempRepo } from "@hanko/core/test/make-temp-repo"
import { readShownCheck } from "@/read-shown-check"
import { samplePr } from "@hanko/core/test/sample-pr"

test("読めたら注意なしで返す", async () => {
  const cwd = await makeTempRepo()
  const shown = await readShownCheck(cwd, samplePr({}))

  expect(shown.check?.result).toBeNull()
  expect(shown.warnings).toEqual([])
})

test("git の外など読めないときは null と注意", async () => {
  const shown = await readShownCheck("/", samplePr({}))

  expect(shown.check).toBeNull()
  expect(shown.warnings[0]).toContain("確認の結果を読めない")
})
