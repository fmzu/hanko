import { expect, test } from "bun:test"
import { App } from "@/shell/app"
import { fakeApi } from "@/test/fake-api"
import { renderWithQuery } from "@/test/render-with-query"

test("URL の # の場所を開く", async () => {
  window.location.hash = "#/issues?repo=%2Fwork%2Fapp"

  fakeApi((request) => {
    if (request.path === "/api/repos") {
      return { repos: [{ path: "/work/app", name: "app" }] }
    }

    return { issues: [], failures: [] }
  })

  const screen = renderWithQuery(<App />)

  expect(await screen.findByText("Issue は無い")).toBeTruthy()
})

test("リポジトリの一覧が読めなければ、理由を出す", async () => {
  window.location.hash = ""

  fakeApi(() => null)

  const screen = renderWithQuery(<App />)

  expect(await screen.findByText("読めなかった: Error: 見つからない")).toBeTruthy()
})
