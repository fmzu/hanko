import { expect, test } from "bun:test"
import { goTo } from "@/route/go-to"

test("画面の場所を URL の # に書く", () => {
  goTo({ repo: "/work/app", view: "pr", id: "abc" })

  expect(window.location.hash).toBe("#/prs/abc?repo=%2Fwork%2Fapp")
})
