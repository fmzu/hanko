import { expect, test } from "bun:test"
import { gitText } from "#/git/git-text"
import { tryMerge } from "#/merge/try-merge"
import { commitFiles } from "#/test/commit-files"
import { makeTempRepo } from "#/test/make-temp-repo"

/** テスト用に、main から2つのブランチを分け、それぞれにファイルを書いた先頭を返す */
async function makeForks(
  left: Record<string, string>,
  right: Record<string, string>,
): Promise<{ cwd: string; left: string; right: string }> {
  const cwd = await makeTempRepo()

  await commitFiles(cwd, { "a.txt": "1\n" })
  await gitText({ cwd, args: ["switch", "--quiet", "-c", "left"], input: null })

  const leftSha = await commitFiles(cwd, left)

  await gitText({ cwd, args: ["switch", "--quiet", "--detach", "HEAD~1"], input: null })

  return { cwd, left: leftSha, right: await commitFiles(cwd, right) }
}

test("衝突しなければ合わせた木を返す", async () => {
  const forks = await makeForks({ "b.txt": "b" }, { "c.txt": "c" })
  const trial = await tryMerge({ cwd: forks.cwd, targetSha: forks.left, headSha: forks.right })

  expect(trial).toMatchObject({ conflict: false })
  expect(trial instanceof Error || trial.conflict ? null : trial.tree).toMatch(/^[0-9a-f]{40}$/)
})

test("衝突すれば、衝突したファイルを返す", async () => {
  const forks = await makeForks({ "a.txt": "2\n" }, { "a.txt": "3\n" })

  expect(await tryMerge({ cwd: forks.cwd, targetSha: forks.left, headSha: forks.right })).toEqual({
    conflict: true,
    files: ["a.txt"],
  })
})

test("無いコミットなら Error", async () => {
  const forks = await makeForks({ "b.txt": "b" }, { "c.txt": "c" })

  expect(
    await tryMerge({ cwd: forks.cwd, targetSha: forks.left, headSha: "f".repeat(40) }),
  ).toBeInstanceOf(Error)
})
