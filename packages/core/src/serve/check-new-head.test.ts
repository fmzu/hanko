import { expect, test } from "bun:test"
import { gitText } from "#/git/git-text"
import { checkNewHead } from "#/serve/check-new-head"
import { commitFiles } from "#/test/commit-files"
import { makeCheckedRepo } from "#/test/make-checked-repo"

/** テスト用に、置き場の main の先頭を返す */
async function mainSha(cwd: string): Promise<string> {
  return String(
    await gitText({ cwd, args: ["rev-parse", "refs/remotes/origin/main"], input: null }),
  )
}

test("前と同じ先頭なら false、新しい先頭なら true", async () => {
  const repo = await makeCheckedRepo({ "a.txt": "a" })
  const targetSha = await mainSha(repo.cwd)
  const next = await commitFiles(repo.cwd, { "b.txt": "b" })

  expect(
    await checkNewHead({
      cwd: repo.cwd,
      pr: repo.pr,
      heads: { headSha: repo.pr.headSha, targetSha },
    }),
  ).toBe(false)
  expect(
    await checkNewHead({ cwd: repo.cwd, pr: repo.pr, heads: { headSha: next, targetSha } }),
  ).toBe(true)
})

test("新しい先頭が入れ先にもう入っていれば Error", async () => {
  const repo = await makeCheckedRepo({ "a.txt": "a" })
  const targetSha = await mainSha(repo.cwd)

  expect(
    await checkNewHead({ cwd: repo.cwd, pr: repo.pr, heads: { headSha: targetSha, targetSha } }),
  ).toBeInstanceOf(Error)
})

test("先頭のコミットが読めなければ Error", async () => {
  const repo = await makeCheckedRepo({ "a.txt": "a" })
  const targetSha = await mainSha(repo.cwd)

  expect(
    await checkNewHead({
      cwd: repo.cwd,
      pr: repo.pr,
      heads: { headSha: "f".repeat(40), targetSha },
    }),
  ).toBeInstanceOf(Error)
})
