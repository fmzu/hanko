import { expect, test } from "bun:test"
import { gitText } from "#/git/git-text"
import { createIssue } from "#/issue/create-issue"
import { getIssue } from "#/issue/get-issue"
import { getPr } from "#/pr/get-pr"
import { servePr } from "#/serve/serve-pr"
import { makeCheckedRepo } from "#/test/make-checked-repo"

const author = { name: "serve", email: "serve@example.com" }

/** テスト用に、ツールの外で feature を main にマージして送る */
async function mergeOutside(cwd: string): Promise<void> {
  await gitText({ cwd, args: ["switch", "--quiet", "main"], input: null })
  await gitText({
    cwd,
    args: ["merge", "--quiet", "--no-ff", "-m", "外で", "feature"],
    input: null,
  })
  await gitText({ cwd, args: ["push", "--quiet", "origin", "main"], input: null })
}

test("まだ入っていなければ、確認を流す", async () => {
  const repo = await makeCheckedRepo({ "ok.txt": "ok" })

  expect(await servePr({ cwd: repo.cwd, remote: "origin", author, pr: repo.pr })).toMatchObject({
    merged: false,
    ranCheck: true,
    result: { status: "passed" },
  })
})

test("外でマージされていたら、マージ済みにして紐づく Issue を閉じる（確認は流さない）", async () => {
  const repo = await makeCheckedRepo({ "ok.txt": "ok" })
  const issueId = String(await createIssue({ cwd: repo.cwd, author, title: "題", body: "" }))

  await mergeOutside(repo.cwd)

  const served = await servePr({
    cwd: repo.cwd,
    remote: "origin",
    author,
    pr: { ...repo.pr, issueId },
  })

  expect(served).toMatchObject({ merged: true, ranCheck: false, error: null })
  expect(await getPr({ cwd: repo.cwd, prId: repo.pr.id })).toMatchObject({ state: "merged" })
  expect(await getIssue({ cwd: repo.cwd, issueId })).toMatchObject({ isClosed: true })
})

test("マージのあと元のブランチが消されていても、記録された head でマージ済みと分かる", async () => {
  const repo = await makeCheckedRepo({ "ok.txt": "ok" })

  await mergeOutside(repo.cwd)
  await gitText({
    cwd: repo.cwd,
    args: ["push", "--quiet", "origin", "--delete", "feature"],
    input: null,
  })

  expect(await servePr({ cwd: repo.cwd, remote: "origin", author, pr: repo.pr })).toMatchObject({
    merged: true,
  })
})

test("入れ先が置き場に無ければ、理由を返す", async () => {
  const repo = await makeCheckedRepo({})

  expect(
    await servePr({
      cwd: repo.cwd,
      remote: "origin",
      author,
      pr: { ...repo.pr, targetBranch: "gone" },
    }),
  ).toMatchObject({ merged: false, error: "入れ先のブランチが置き場に無い: gone" })
})
