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
    "src/a.test.ts": "a",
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

test("テストを足しただけ・scripts の無い package.json を足しただけなら目印は無い", async () => {
  const branches = await makeBranches({
    "src/b.test.ts": "x",
    "packages/csv/package.json": JSON.stringify({ name: "csv" }),
  })

  expect(await getCheckMarks(branches)).toEqual({
    touchesTests: false,
    touchesCheckConfig: false,
    touchesScripts: false,
  })
})

test("scripts のある package.json を足したら目印を付ける", async () => {
  const branches = await makeBranches({
    "packages/csv/package.json": JSON.stringify({ scripts: { test: "true" } }),
  })

  expect(await getCheckMarks(branches)).toMatchObject({ touchesScripts: true })
})

test("もとからあるテストを消したら目印を付ける", async () => {
  const cwd = await makeTempRepo()
  const targetSha = await commitFiles(cwd, { "src/a.test.ts": "x" })

  await gitText({ cwd, args: ["switch", "--quiet", "-c", "feature"], input: null })
  await gitText({ cwd, args: ["rm", "--quiet", "src/a.test.ts"], input: null })

  const headSha = await commitFiles(cwd, {})

  expect(await getCheckMarks({ cwd, targetSha, headSha })).toMatchObject({ touchesTests: true })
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
