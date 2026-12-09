import { expect, test } from "bun:test"
import { getPrHeads } from "#/serve/get-pr-heads"
import { gitText } from "#/git/git-text"
import { makeCheckedRepo } from "#/test/make-checked-repo"

test("置き場での元と入れ先の今の先頭", async () => {
  const repo = await makeCheckedRepo({ "ok.txt": "ok" })
  const targetSha = await gitText({
    cwd: repo.cwd,
    args: ["rev-parse", "refs/remotes/origin/main"],
    input: null,
  })

  expect(await getPrHeads({ cwd: repo.cwd, remote: "origin", pr: repo.pr })).toEqual({
    headSha: repo.pr.headSha,
    targetSha: String(targetSha),
  })
})

test("どちらかが置き場に無ければ Error", async () => {
  const repo = await makeCheckedRepo({})

  expect(
    await getPrHeads({ cwd: repo.cwd, remote: "origin", pr: { ...repo.pr, sourceBranch: "gone" } }),
  ).toBeInstanceOf(Error)
  expect(
    await getPrHeads({ cwd: repo.cwd, remote: "origin", pr: { ...repo.pr, targetBranch: "gone" } }),
  ).toBeInstanceOf(Error)
})
