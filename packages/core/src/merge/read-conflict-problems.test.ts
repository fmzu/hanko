import { expect, test } from "bun:test"
import { readConflictProblems } from "#/merge/read-conflict-problems"
import { makeMergeRepo } from "#/test/make-merge-repo"
import { gitText } from "#/git/git-text"

test("衝突すればファイルの名前つきの理由、しなければ空", async () => {
  const repo = await makeMergeRepo({
    testScript: "process.exit(0)",
    mainFiles: { "x.txt": "1\n" },
    branches: { a: { "x.txt": "a\n" }, b: { "x.txt": "b\n" } },
  })
  const sha = async (ref: string) =>
    String(await gitText({ cwd: repo.cwd, args: ["rev-parse", ref], input: null }))

  expect(
    await readConflictProblems({
      cwd: repo.cwd,
      targetSha: await sha("main"),
      headSha: await sha("a"),
    }),
  ).toEqual([])
  expect(
    await readConflictProblems({
      cwd: repo.cwd,
      targetSha: await sha("a"),
      headSha: await sha("b"),
    }),
  ).toEqual([{ kind: "conflict", message: "入れ先と衝突する: x.txt" }])
})
