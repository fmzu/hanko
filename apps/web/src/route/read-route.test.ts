import { expect, test } from "bun:test"
import { readRoute } from "@/route/read-route"

test("# の後ろから一覧・詳細とリポジトリを読み、読めなければ PR の一覧", () => {
  expect(readRoute("")).toEqual({ repo: null, view: "prs", id: null })
  expect(readRoute("#/prs/abc?repo=%2Fwork%2Fapp")).toEqual({
    repo: "/work/app",
    view: "pr",
    id: "abc",
  })
  expect(readRoute("#/issues?repo=%2Fa")).toEqual({ repo: "/a", view: "issues", id: null })
  expect(readRoute("#/issues/x")).toEqual({ repo: null, view: "issue", id: "x" })
  expect(readRoute("#/nothing")).toEqual({ repo: null, view: "prs", id: null })
})
