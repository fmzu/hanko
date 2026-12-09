import { expect, test } from "bun:test"
import { RouteView } from "@/shell/route-view"
import { fakeApi } from "@/test/fake-api"
import { renderWithQuery } from "@/test/render-with-query"

test("場所に合わせて、その一覧・詳細を読む", async () => {
  const requests = fakeApi((request) => {
    if (request.path === "/api/issues") {
      return { issues: [], failures: [] }
    }

    return null
  })
  const screen = renderWithQuery(<RouteView route={{ repo: "/r", view: "issues", id: null }} />)

  expect(await screen.findByText("Issue は無い")).toBeTruthy()
  expect(requests.map((request) => request.path)).toEqual(["/api/issues"])
})

test("読めなかった区切りは、そこだけ理由を出す", async () => {
  fakeApi(() => null)

  const screen = renderWithQuery(<RouteView route={{ repo: "/r", view: "pr", id: "a1" }} />)

  expect(await screen.findByText("読めなかった: Error: 見つからない")).toBeTruthy()
})
