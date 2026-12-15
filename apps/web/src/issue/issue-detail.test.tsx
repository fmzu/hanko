import { expect, test } from "bun:test"
import { IssueDetail } from "@/issue/issue-detail"
import { SectionBoundary } from "@/shell/section-boundary"
import { fakeApi } from "@/test/fake-api"
import { renderWithQuery } from "@/test/render-with-query"

const author = { name: "藤", email: "a@example.com" }
const issue = {
  id: "i1",
  title: "ボタンが効かない",
  body: "",
  isClosed: false,
  author,
  createdAt: "2026-12-01T00:00:00.000Z",
  updatedAt: "2026-12-01T00:00:00.000Z",
  comments: [{ id: "c1", author, at: "2026-12-01T01:00:00.000Z", body: "見てみる" }],
  skippedCommits: [],
}

test("題・状態・本文・コメントを出し、本文が空ならそう書く", async () => {
  const requests = fakeApi(() => ({ issue }))
  const screen = renderWithQuery(<IssueDetail repo="/r" issueId="i1" />)

  expect(await screen.findByRole("heading", { name: "ボタンが効かない" })).toBeTruthy()
  expect(screen.getByText(/開いている・藤・/)).toBeTruthy()
  expect(screen.getByText("本文なし")).toBeTruthy()
  expect(screen.getByText("見てみる")).toBeTruthy()
  expect(screen.getByRole("link", { name: "Issue 一覧" }).getAttribute("href")).toBe(
    "#/issues?repo=%2Fr",
  )
  expect(requests[0]).toMatchObject({ path: "/api/issues/detail" })
})

test("本文とコメントを Markdown の形で出す", async () => {
  const comments = [{ ...issue.comments[0], body: "- `x` を見る" }]
  fakeApi(() => ({ issue: { ...issue, body: "## 困っていること", comments } }))
  const screen = renderWithQuery(<IssueDetail repo="/r" issueId="i1" />)

  expect(await screen.findByRole("heading", { name: "困っていること" })).toBeTruthy()
  expect(screen.getByText("x").tagName).toBe("CODE")
})

test("読めなければ、外の区切りに理由を出させる", async () => {
  fakeApi(() => null)

  const screen = renderWithQuery(
    <SectionBoundary>
      <IssueDetail repo="/r" issueId="i1" />
    </SectionBoundary>,
  )

  expect(await screen.findByText("読めなかった: Error: 見つからない")).toBeTruthy()
})
