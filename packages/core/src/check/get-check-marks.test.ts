import { expect, test } from "bun:test"
import { getCheckMarks } from "#/check/get-check-marks"
import { gitText } from "#/git/git-text"
import { commitFiles } from "#/test/commit-files"
import { makeTempRepo } from "#/test/make-temp-repo"

/** テスト用に、入れ先のコミットと、そこから分けた PR のコミットを作る */
async function makeBranches(
  prFiles: Record<string, string>,
): Promise<{ cwd: string; targetSha: string; headSha: string }> {
  const cwd = await makeTempRepo()
  const targetSha = await commitFiles(cwd, {
    "package.json": JSON.stringify({ scripts: { test: "bun test" } }),
    "src/a.ts": "a",
  })

  await gitText({ cwd, args: ["switch", "--quiet", "-c", "feature"], input: null })

  return { cwd, targetSha, headSha: await commitFiles(cwd, prFiles) }
}

test("ふつうの変更なら目印は無い（package.json の scripts 以外の変更も数えない）", async () => {
  const branches = await makeBranches({
    "src/a.ts": "b",
    "package.json": JSON.stringify({ scripts: { test: "bun test" }, version: "2" }),
  })

  expect(await getCheckMarks(branches)).toEqual({
    touchesTests: false,
    touchesCheckConfig: false,
    touchesScripts: false,
  })
})

test("テスト・確認の設定・scripts の変更に目印を付ける", async () => {
  const branches = await makeBranches({
    "src/a.test.ts": "x",
    ".hanko/checks.json": "{}",
    "package.json": JSON.stringify({ scripts: { test: "true" } }),
  })

  expect(await getCheckMarks(branches)).toEqual({
    touchesTests: true,
    touchesCheckConfig: true,
    touchesScripts: true,
  })
})

test("入れ先の側の変化は PR の変更に数えない", async () => {
  const branches = await makeBranches({ "src/a.ts": "b" })

  await gitText({ cwd: branches.cwd, args: ["switch", "--quiet", "-"], input: null })

  const movedTarget = await commitFiles(branches.cwd, { "src/a.test.ts": "入れ先で足したテスト" })

  expect(await getCheckMarks({ ...branches, targetSha: movedTarget })).toMatchObject({
    touchesTests: false,
  })
})
