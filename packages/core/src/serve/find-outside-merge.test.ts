import { expect, test } from "bun:test"
import { getCommit } from "#/git/get-commit"
import { gitText } from "#/git/git-text"
import { findOutsideMerge } from "#/serve/find-outside-merge"
import { commitFiles } from "#/test/commit-files"
import { makeCheckedRepo } from "#/test/make-checked-repo"

test("入れ先に head が入っていなければ null、入っていれば入れ先の先頭", async () => {
  const repo = await makeCheckedRepo({ "a.txt": "a" })
  const props = { cwd: repo.cwd, remote: "origin", pr: repo.pr }

  expect(await findOutsideMerge(props)).toBeNull()

  await gitText({ cwd: repo.cwd, args: ["push", "--quiet", "origin", "feature:main"], input: null })

  expect(await findOutsideMerge(props)).toBe(
    String(await getCommit({ cwd: repo.cwd, revision: "refs/remotes/origin/main" })),
  )
})

test("元のブランチを入れ先まで巻き戻しただけなら、入ったとみなさない", async () => {
  const repo = await makeCheckedRepo({ "a.txt": "a" })

  await gitText({
    cwd: repo.cwd,
    args: ["push", "--quiet", "--force", "origin", "main:feature"],
    input: null,
  })

  expect(await findOutsideMerge({ cwd: repo.cwd, remote: "origin", pr: repo.pr })).toBeNull()
})

test("受け取った元のブランチが古くても、記録された head が入っていなければ入ったとみなさない", async () => {
  const repo = await makeCheckedRepo({ "a.txt": "a" })

  await gitText({ cwd: repo.cwd, args: ["push", "--quiet", "origin", "feature:main"], input: null })

  // 同じ名前で出し直した新しい PR（head は入れ先に入っていない新しいコミット）。置き場の feature はまだ古い
  const newHead = await commitFiles(repo.cwd, { "b.txt": "b" })
  const pr = { ...repo.pr, headSha: newHead }

  expect(await findOutsideMerge({ cwd: repo.cwd, remote: "origin", pr })).toBeNull()
})

test("元のブランチが消えていれば、記録された head で見る", async () => {
  const repo = await makeCheckedRepo({ "a.txt": "a" })

  await gitText({ cwd: repo.cwd, args: ["push", "--quiet", "origin", "feature:main"], input: null })
  await gitText({
    cwd: repo.cwd,
    args: ["push", "--quiet", "origin", "--delete", "feature"],
    input: null,
  })

  expect(await findOutsideMerge({ cwd: repo.cwd, remote: "origin", pr: repo.pr })).toBe(
    String(await getCommit({ cwd: repo.cwd, revision: "refs/remotes/origin/main" })),
  )
})
