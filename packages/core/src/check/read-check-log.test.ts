import { expect, test } from "bun:test"
import { readCheckLog } from "#/check/read-check-log"
import { readPrCheck } from "#/check/read-pr-check"
import { makeMergeRepo } from "#/test/make-merge-repo"
import { pickPr } from "#/test/pick-pr"

test("結果に載ったログだけ読む", async () => {
  const repo = await makeMergeRepo({
    testScript: "console.log('ログの中身')",
    mainFiles: {},
    branches: { a: { "a.txt": "a" } },
  })
  const pr = pickPr(repo.prs, "a")
  const base = { cwd: repo.cwd, prId: pr.id, headSha: pr.headSha }
  const check = await readPrCheck(base)
  const logFile = String(check instanceof Error ? null : check.result?.runs[0]?.logFile)

  expect(await readCheckLog({ ...base, logFile })).toContain("ログの中身")
  expect(String(await readCheckLog({ ...base, logFile: "../../../result.json" }))).toContain(
    "確認の結果に無いログ",
  )
})
