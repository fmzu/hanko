import { expect, test } from "bun:test"
import { gitText } from "#/git/git-text"
import { GitError } from "#/git/git-error"
import { makeTempRepo } from "#/test/make-temp-repo"

test("成功なら前後の空白を除いた出力", async () => {
  const cwd = await makeTempRepo()

  expect(await gitText({ cwd, args: ["config", "user.name"], input: null })).toBe("テスト")
})

test("失敗なら GitError", async () => {
  const cwd = await makeTempRepo()
  const failed = await gitText({ cwd, args: ["rev-parse", "--verify", "no-such-ref"], input: null })

  expect(failed).toBeInstanceOf(GitError)
  expect(failed instanceof GitError ? failed.props.output.exitCode : 0).not.toBe(0)
})
