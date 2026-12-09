import { expect, test } from "bun:test"
import { IssueList } from "@/issue/issue-list"
import { fakeApi } from "@/test/fake-api"
import { renderWithQuery } from "@/test/render-with-query"

/** 画面のテスト用の Issue */
function sampleIssue(id: string, title: string, updatedAt: string) {
  const author = { name: "A", email: "a@example.com" }

  return {
    id,
    title,
    body: "",
    isClosed: false,
    author,
    createdAt: updatedAt,
    updatedAt,
    comments: [],
    skippedCommits: [],
  }
}

test("新しく動いた順に並べ、閉じたものに印を付け、読めなかったものを出す", async () => {
  const older = sampleIssue("i1", "古い", "2026-12-01T00:00:00.000Z")
  const closed = { ...sampleIssue("i2", "新しい", "2026-12-02T00:00:00.000Z"), isClosed: true }
  const requests = fakeApi(() => ({ issues: [older, closed], failures: ["i3: 壊れている"] }))
  const screen = renderWithQuery(<IssueList repo="/r" />)
  const links = await screen.findAllByRole("link")

  expect(links.map((link) => link.textContent)).toEqual(["新しい", "古い"])
  expect(links[0]?.getAttribute("href")).toBe("#/issues/i2?repo=%2Fr")
  expect(screen.getByText("閉じた")).toBeTruthy()
  expect(screen.getByText("読めなかった Issue: i3: 壊れている")).toBeTruthy()
  expect(requests[0]).toMatchObject({ path: "/api/issues", search: "?repo=%2Fr" })
})

test("Issue が無ければそう出す", async () => {
  fakeApi(() => ({ issues: [], failures: [] }))

  const screen = renderWithQuery(<IssueList repo="/r" />)

  expect(await screen.findByText("Issue は無い")).toBeTruthy()
})
