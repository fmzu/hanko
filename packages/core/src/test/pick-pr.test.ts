import { expect, test } from "bun:test"
import { makeCheckedRepo } from "#/test/make-checked-repo"
import { pickPr } from "#/test/pick-pr"

test("名前で PR を取り出し、無ければ投げる", async () => {
  const repo = await makeCheckedRepo({})

  expect(pickPr(new Map([["a", repo.pr]]), "a")).toBe(repo.pr)
  expect(() => pickPr(new Map(), "b")).toThrow("テスト用の PR が無い: b")
})
