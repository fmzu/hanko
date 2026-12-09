import { expect, test } from "bun:test"
import { readTestConfig } from "#/merge/read-test-config"
import { commitFiles } from "#/test/commit-files"
import { makeTempRepo } from "#/test/make-temp-repo"

test("test の種類の確認だけ残す。設定が無ければ Error", async () => {
  const cwd = await makeTempRepo()
  const empty = await commitFiles(cwd, { "a.txt": "a" })
  const checks = [
    { name: "t", kind: "test", command: ["true"] },
    { name: "r", kind: "review", command: ["true"] },
  ]
  const configured = await commitFiles(cwd, { ".hanko/checks.json": JSON.stringify({ checks }) })
  const config = await readTestConfig({ cwd, targetSha: configured })

  expect(config instanceof Error ? null : config.checks.map((check) => check.name)).toEqual(["t"])
  expect(await readTestConfig({ cwd, targetSha: empty })).toBeInstanceOf(Error)
})
