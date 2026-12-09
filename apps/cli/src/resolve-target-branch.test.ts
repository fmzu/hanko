import { expect, test } from "bun:test"
import { gitText } from "@hanko/core/git/git-text"
import { makeBranchRepo } from "@hanko/core/test/make-branch-repo"
import { makeTempRepo } from "@hanko/core/test/make-temp-repo"
import { resolveTargetBranch } from "@/resolve-target-branch"
import { makeInput } from "@/test/make-input"

test("--target を優先する", async () => {
  const input = makeInput({ cwd: await makeTempRepo(), positionals: [], options: { target: "b" } })

  expect(await resolveTargetBranch(input, "origin")).toBe("b")
})

test("指定が無ければ置き場の既定のブランチ", async () => {
  const repo = await makeBranchRepo()
  const input = makeInput({ cwd: repo.cwd, positionals: [], options: {} })

  expect(await resolveTargetBranch(input, "origin")).toBe("main")
})

test("置き場の HEAD が無いブランチを指していれば、指定を促す Error", async () => {
  const repo = await makeBranchRepo()
  const input = makeInput({ cwd: repo.cwd, positionals: [], options: {} })

  await gitText({ cwd: repo.cwd, args: ["remote", "set-head", "origin", "--delete"], input: null })
  await gitText({
    cwd: repo.remotePath,
    args: ["symbolic-ref", "HEAD", "refs/heads/no-such-branch"],
    input: null,
  })

  const resolved = await resolveTargetBranch(input, "origin")

  expect(resolved).toBeInstanceOf(Error)
  expect(String(resolved)).toContain("--target")
})
