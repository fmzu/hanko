import { expect, test } from "bun:test"
import { join } from "node:path"
import { tmpdir } from "node:os"
import { runGit } from "#/git/run-git"
import { makeTempRepo } from "#/test/make-temp-repo"

test("git の結果をそのまま返す", async () => {
  const cwd = await makeTempRepo()

  expect(await runGit({ cwd, args: ["config", "user.name"], input: null })).toEqual({
    exitCode: 0,
    stdout: "テスト\n",
    stderr: "",
  })
})

test("フォルダが無くて起動できなくても例外にせず、終了コード -1 で返す", async () => {
  const output = await runGit({
    cwd: join(tmpdir(), "hanko-no-such-folder"),
    args: ["status"],
    input: null,
  })

  expect(output.exitCode).toBe(-1)
  expect(output.stderr).toContain("git を起動できない")
})
