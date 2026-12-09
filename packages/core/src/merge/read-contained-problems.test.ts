import { expect, test } from "bun:test"
import { readContainedProblems } from "#/merge/read-contained-problems"
import { makeMergeRepo } from "#/test/make-merge-repo"
import { pickPr } from "#/test/pick-pr"

test("head が入れ先に入っていれば理由を返し、入っていなければ空。確かめられなければその理由", async () => {
  const repo = await makeMergeRepo({
    testScript: "",
    mainFiles: {},
    branches: { a: { "a.txt": "a" } },
  })
  const pr = pickPr(repo.prs, "a")
  const base = { cwd: repo.cwd }

  expect(
    await readContainedProblems({ ...base, headSha: pr.headSha, targetSha: pr.headSha }),
  ).toEqual([{ kind: "contained", message: "head はもう入れ先に入っている（入れるものが無い）" }])
  expect(await readContainedProblems({ ...base, headSha: pr.headSha, targetSha: "main" })).toEqual(
    [],
  )
  expect(
    (await readContainedProblems({ ...base, headSha: "f".repeat(40), targetSha: pr.headSha }))[0],
  ).toMatchObject({ kind: "unknown", message: expect.stringContaining("確かめられない") })
})
