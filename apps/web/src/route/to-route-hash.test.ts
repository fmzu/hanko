import { expect, test } from "bun:test"
import { readRoute } from "@/route/read-route"
import { toRouteHash } from "@/route/to-route-hash"

test("画面の場所を # の後ろにし、読み直すと同じ場所に戻る", () => {
  const route = { repo: "/work/my app", view: "pr" as const, id: "abc" }

  expect(toRouteHash({ repo: null, view: "issues", id: null })).toBe("#/issues")
  expect(readRoute(toRouteHash(route))).toEqual(route)
})
