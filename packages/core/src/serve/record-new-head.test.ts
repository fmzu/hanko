import { expect, test } from "bun:test"
import { gitText } from "#/git/git-text"
import { getPr } from "#/pr/get-pr"
import { recordNewHead } from "#/serve/record-new-head"
import { commitFiles } from "#/test/commit-files"
import { makeCheckedRepo } from "#/test/make-checked-repo"

const author = { name: "serve", email: "serve@example.com" }

/** テスト用に、置き場の main の先頭を返す */
async function mainSha(cwd: string): Promise<string> {
  return String(
    await gitText({ cwd, args: ["rev-parse", "refs/remotes/origin/main"], input: null }),
  )
}

test("動いていなければ false、動いていれば記録して true", async () => {
  const repo = await makeCheckedRepo({ "a.txt": "a" })
  const targetSha = await mainSha(repo.cwd)
  const same = await recordNewHead({
    cwd: repo.cwd,
    author,
    pr: repo.pr,
    heads: { headSha: repo.pr.headSha, targetSha },
  })
  const next = await commitFiles(repo.cwd, { "b.txt": "b" })
  const moved = await recordNewHead({
    cwd: repo.cwd,
    author,
    pr: repo.pr,
    heads: { headSha: next, targetSha },
  })

  expect([same, moved]).toEqual([false, true])
  expect(await getPr({ cwd: repo.cwd, prId: repo.pr.id })).toMatchObject({ headSha: next })
})

test("入れ先にもう入っている先頭へ動いたら、記録せず Error", async () => {
  const repo = await makeCheckedRepo({ "a.txt": "a" })
  const targetSha = await mainSha(repo.cwd)
  const moved = await recordNewHead({
    cwd: repo.cwd,
    author,
    pr: repo.pr,
    heads: { headSha: targetSha, targetSha },
  })

  expect(moved).toBeInstanceOf(Error)
  expect(await getPr({ cwd: repo.cwd, prId: repo.pr.id })).toMatchObject({
    headSha: repo.pr.headSha,
  })
})
