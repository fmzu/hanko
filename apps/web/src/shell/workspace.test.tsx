import { expect, test } from "bun:test"
import { Workspace } from "@/shell/workspace"
import { fakeApi } from "@/test/fake-api"
import { renderWithQuery } from "@/test/render-with-query"

test("リポジトリを選んでいなければ最初のものを開き、今いる区切りに印を付ける", async () => {
  const requests = fakeApi((request) => {
    if (request.path === "/api/repos") {
      return { repos: [{ path: "/work/app", name: "app" }] }
    }

    if (request.path === "/api/issues") {
      return { issues: [], failures: [] }
    }

    return null
  })
  const screen = renderWithQuery(<Workspace route={{ repo: null, view: "issues", id: null }} />)

  expect(await screen.findByText("Issue は無い")).toBeTruthy()
  expect(screen.getByRole("link", { name: "Issue" }).getAttribute("aria-current")).toBe("page")
  expect(screen.getByRole("link", { name: "PR" }).getAttribute("href")).toBe(
    "#/prs?repo=%2Fwork%2Fapp",
  )
  expect(requests.find((request) => request.path === "/api/issues")?.search).toBe(
    "?repo=%2Fwork%2Fapp",
  )
})

test("リポジトリが1つも無ければ、登録のしかたを出す", async () => {
  fakeApi(() => ({ repos: [] }))

  const screen = renderWithQuery(<Workspace route={{ repo: null, view: "prs", id: null }} />)

  expect(
    await screen.findByText("リポジトリが無い。上でフォルダのパスを入れて登録する"),
  ).toBeTruthy()
})
