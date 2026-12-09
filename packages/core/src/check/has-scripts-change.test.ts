import { expect, test } from "bun:test"
import { hasScriptsChange } from "#/check/has-scripts-change"
import { commitFiles } from "#/test/commit-files"
import { makeTempRepo } from "#/test/make-temp-repo"

test("下のフォルダの package.json の scripts の変化も見つける。scripts 以外の変化は数えない", async () => {
  const cwd = await makeTempRepo()
  const baseSha = await commitFiles(cwd, {
    "apps/x/package.json": JSON.stringify({ scripts: { test: "a" }, version: "1" }),
  })
  const versionOnly = await commitFiles(cwd, {
    "apps/x/package.json": JSON.stringify({ scripts: { test: "a" }, version: "2" }),
  })
  const scriptsChanged = await commitFiles(cwd, {
    "apps/x/package.json": JSON.stringify({ scripts: { test: "b" }, version: "2" }),
  })
  const changedFiles = ["apps/x/package.json"]

  expect(await hasScriptsChange({ cwd, baseSha, headSha: versionOnly, changedFiles })).toBe(false)
  expect(await hasScriptsChange({ cwd, baseSha, headSha: scriptsChanged, changedFiles })).toBe(true)
})
