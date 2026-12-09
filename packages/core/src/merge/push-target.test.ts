import { expect, test } from "bun:test"
import { chmod, writeFile } from "node:fs/promises"
import { join } from "node:path"
import { gitText } from "#/git/git-text"
import { pushTarget } from "#/merge/push-target"
import { makeBranchRepo } from "#/test/make-branch-repo"

test("進めるだけなら送り、入れ先が先に動いていれば moved", async () => {
  const repo = await makeBranchRepo()
  const feature = String(
    await gitText({ cwd: repo.cwd, args: ["rev-parse", "feature"], input: null }),
  )
  const old = String(await gitText({ cwd: repo.cwd, args: ["rev-parse", "main"], input: null }))
  const props = { cwd: repo.cwd, remote: "origin", branch: "main", targetSha: old }

  expect(await pushTarget({ ...props, commit: feature })).toBe("pushed")

  const other = String(
    await gitText({
      cwd: repo.cwd,
      args: ["commit-tree", "-p", old, "-m", "別", `${old}^{tree}`],
      input: null,
    }),
  )

  expect(await pushTarget({ ...props, commit: other })).toBe("moved")
})

test("置き場に届かなければ Error", async () => {
  const repo = await makeBranchRepo()

  expect(
    await pushTarget({
      cwd: repo.cwd,
      remote: "nothing",
      branch: "main",
      targetSha: "f".repeat(40),
      commit: "f".repeat(40),
    }),
  ).toBeInstanceOf(Error)
})

test("置き場のフックが断れば、moved ではなく理由つきの Error", async () => {
  const repo = await makeBranchRepo()
  const hook = join(repo.remotePath, "hooks", "pre-receive")
  const feature = String(
    await gitText({ cwd: repo.cwd, args: ["rev-parse", "feature"], input: null }),
  )
  const old = String(await gitText({ cwd: repo.cwd, args: ["rev-parse", "main"], input: null }))

  await writeFile(hook, "#!/bin/sh\necho 断る >&2\nexit 1\n")
  await chmod(hook, 0o755)

  expect(
    String(
      await pushTarget({
        cwd: repo.cwd,
        remote: "origin",
        branch: "main",
        targetSha: old,
        commit: feature,
      }),
    ),
  ).toContain("Error: 入れ先 main に送れない")
})
