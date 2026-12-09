import { expect, test } from "bun:test"
import { gitText } from "#/git/git-text"
import { checkRemoteTarget } from "#/pr/check-remote-target"
import { cloneTemp } from "#/test/clone-temp"
import { makeBranchRepo } from "#/test/make-branch-repo"

/** テスト用の PR を出す頼み（feature → target） */
function request(cwd: string, targetBranch: string) {
  const author = { name: "A", email: "a@example.com" }

  return {
    cwd,
    remote: "origin",
    author,
    title: "題",
    body: "",
    sourceBranch: "feature",
    targetBranch,
    issueId: null,
  }
}

test("入れ先が置き場に無ければ Error", async () => {
  const repo = await makeBranchRepo()

  expect(await checkRemoteTarget(request(repo.cwd, "gone"))).toBeInstanceOf(Error)
})

test("別の clone で元のブランチがもう入れ先に入っていれば、受け取り直して Error にする", async () => {
  const repo = await makeBranchRepo()

  expect(await checkRemoteTarget(request(repo.cwd, "main"))).toBe(true)

  // 別の clone が、この clone の feature を main に入れる（この clone の refs/remotes/origin/main は古いまま）
  await gitText({
    cwd: repo.cwd,
    args: ["push", "--quiet", "origin", "feature:refs/heads/tmp"],
    input: null,
  })

  const other = await cloneTemp(repo.remotePath, "b@example.com")

  await gitText({
    cwd: other,
    args: ["push", "--quiet", "origin", "origin/tmp:refs/heads/main"],
    input: null,
  })

  const checked = await checkRemoteTarget(request(repo.cwd, "main"))

  expect(checked).toBeInstanceOf(Error)
  expect(checked instanceof Error ? checked.message : "").toContain("入れるものが無い")
})
