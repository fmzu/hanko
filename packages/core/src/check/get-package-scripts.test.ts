import { expect, test } from "bun:test"
import { getPackageScripts } from "#/check/get-package-scripts"
import { commitFiles } from "#/test/commit-files"
import { makeTempRepo } from "#/test/make-temp-repo"

test("scripts を比べられる文字列にする。ファイルが無ければ scripts が無いのと同じ、読めなければ null", async () => {
  const cwd = await makeTempRepo()
  const commit = await commitFiles(cwd, {
    "package.json": JSON.stringify({ scripts: { test: "bun test" } }),
    "broken/package.json": "{",
    "none/package.json": "{}",
  })

  expect(await getPackageScripts({ cwd, commit, path: "package.json" })).toBe(
    JSON.stringify({ test: "bun test" }),
  )
  expect(await getPackageScripts({ cwd, commit, path: "none/package.json" })).toBe("null")
  expect(await getPackageScripts({ cwd, commit, path: "broken/package.json" })).toBeNull()
  expect(await getPackageScripts({ cwd, commit, path: "missing/package.json" })).toBe("null")
})
