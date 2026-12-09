import { expect, test } from "bun:test"
import { serveOpenPr } from "#/serve/serve-open-pr"
import { getPr } from "#/pr/get-pr"
import { gitText } from "#/git/git-text"
import { commitFiles } from "#/test/commit-files"
import { makeCheckedRepo } from "#/test/make-checked-repo"

const author = { name: "serve", email: "serve@example.com" }

test("head を確認し、元のブランチが進んだら記録して流し直す", async () => {
  const repo = await makeCheckedRepo({ "other.txt": "x" })
  const first = await serveOpenPr({ cwd: repo.cwd, remote: "origin", author, pr: repo.pr })
  const nextHead = await commitFiles(repo.cwd, { "ok.txt": "ok" })

  await gitText({ cwd: repo.cwd, args: ["push", "--quiet", "origin", "feature"], input: null })

  const second = await serveOpenPr({ cwd: repo.cwd, remote: "origin", author, pr: repo.pr })

  expect(first).toMatchObject({
    headSha: repo.pr.headSha,
    headMoved: false,
    ranCheck: true,
    result: { status: "failed" },
    error: null,
  })
  expect(second).toMatchObject({
    headSha: nextHead,
    headMoved: true,
    ranCheck: true,
    result: { status: "passed" },
    error: null,
  })
  expect(await getPr({ cwd: repo.cwd, prId: repo.pr.id })).toMatchObject({
    headSha: nextHead,
    createdHeadSha: repo.pr.headSha,
  })
})

test("元のブランチが置き場から消えていたら、理由を返して流さない", async () => {
  const repo = await makeCheckedRepo({})

  expect(
    await serveOpenPr({
      cwd: repo.cwd,
      remote: "origin",
      author,
      pr: { ...repo.pr, sourceBranch: "gone" },
    }),
  ).toMatchObject({ ranCheck: false, error: "元のブランチが置き場に無い: gone" })
})
