import { expect, test } from "bun:test"
import { realpath } from "node:fs/promises"
import { dirname, join } from "node:path"
import { getChecksDir } from "#/check/get-checks-dir"
import { gitText } from "#/git/git-text"
import { makeTempRepo } from "#/test/make-temp-repo"

test(".git の中の hanko/checks を返す。worktree の中からでも同じ .git を指す", async () => {
  const cwd = await makeTempRepo()

  await gitText({ cwd, args: ["commit", "--quiet", "--allow-empty", "-m", "a"], input: null })
  await gitText({ cwd, args: ["worktree", "add", "--quiet", "--detach", "wt"], input: null })

  const gitDir = await realpath(join(cwd, ".git"))

  for (const from of [cwd, join(cwd, "wt")]) {
    const checksDir = String(await getChecksDir(from))

    expect(checksDir.replaceAll("\\", "/")).toEndWith("/hanko/checks")
    expect(await realpath(dirname(dirname(checksDir)))).toBe(gitDir)
  }
})
