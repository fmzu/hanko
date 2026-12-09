import { expect, test } from "bun:test"
import { gitText } from "#/git/git-text"
import { readRemoteHeadBranch } from "#/sync/read-remote-head-branch"
import { makeBranchRepo } from "#/test/make-branch-repo"
import { makeTempRepo } from "#/test/make-temp-repo"

/** テスト用に、置き場の HEAD を指定したブランチへ向ける */
async function pointRemoteHead(remotePath: string, branch: string): Promise<void> {
  await gitText({
    cwd: remotePath,
    args: ["symbolic-ref", "HEAD", `refs/heads/${branch}`],
    input: null,
  })
}

test("置き場の HEAD が指すブランチを返す", async () => {
  const repo = await makeBranchRepo()

  await pointRemoteHead(repo.remotePath, "main")

  expect(await readRemoteHeadBranch({ cwd: repo.cwd, remote: "origin" })).toBe("main")
})

test("HEAD がまだ無いブランチを指していれば null", async () => {
  const repo = await makeBranchRepo()

  await pointRemoteHead(repo.remotePath, "no-such-branch")

  expect(await readRemoteHeadBranch({ cwd: repo.cwd, remote: "origin" })).toBeNull()
})

test("置き場に届かなければ Error", async () => {
  expect(
    await readRemoteHeadBranch({ cwd: await makeTempRepo(), remote: "origin" }),
  ).toBeInstanceOf(Error)
})
