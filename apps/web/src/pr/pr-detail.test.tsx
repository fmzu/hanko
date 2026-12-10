import { expect, test } from "bun:test"
import { samplePr } from "@hanko/core/test/sample-pr"
import { PrDetail } from "@/pr/pr-detail"
import { fakeApi } from "@/test/fake-api"
import { renderWithQuery } from "@/test/render-with-query"
import { samplePrRow } from "@/test/sample-pr-row"

const author = { name: "藤", email: "a@example.com" }
const issue = {
  id: "i1",
  title: "ボタンが効かない",
  body: "押しても何も起きない",
  isClosed: false,
  author,
  createdAt: "2026-12-01T00:00:00.000Z",
  updatedAt: "2026-12-01T00:00:00.000Z",
  comments: [],
  skippedCommits: [],
}

test("題・ブランチ・頼んだ Issue・変わったファイル・マージできるかを出す", async () => {
  const pr = samplePr({ title: "ボタンを直す", body: "onClick を足した", issueId: "i1", author })
  const row = samplePrRow(pr.id, pr.title)
  const diff = [
    "diff --git a/src/button.tsx b/src/button.tsx",
    "--- a/src/button.tsx",
    "+++ b/src/button.tsx",
    "@@ -1 +1 @@",
    "-a",
    "+b",
  ].join("\n")
  const requests = fakeApi((request) =>
    request.path === "/api/prs/diff"
      ? { diff, generated: {} }
      : { pr, issue, files: ["src/button.tsx"], row },
  )
  const screen = renderWithQuery(<PrDetail repo="/r" prId={pr.id} />)

  expect(await screen.findByRole("heading", { name: "ボタンを直す" })).toBeTruthy()
  expect(screen.getByText(/feature → main・open・藤・/)).toBeTruthy()
  expect(screen.getByText("ボタンが効かない")).toBeTruthy()
  expect(screen.getByText("onClick を足した")).toBeTruthy()
  expect(await screen.findByText("src/button.tsx")).toBeTruthy()
  expect(screen.getByText("マージ可")).toBeTruthy()
  expect(screen.getByRole("button", { name: "マージ" }).hasAttribute("disabled")).toBe(false)
  expect(requests[0]).toMatchObject({ path: "/api/prs/detail" })
})

test("Issue も本文も無ければ頼んだことを出さず、ファイルを出せないときはそう書き、マージできない理由を出し、マージを押せなくする", async () => {
  const pr = samplePr({})
  const row = {
    ...samplePrRow(pr.id, pr.title),
    problems: [{ kind: "conflict" as const, message: "入れ先と衝突する: x.txt" }],
    approvable: false,
  }

  fakeApi(() => ({ pr, issue: null, files: null, row }))

  const screen = renderWithQuery(<PrDetail repo="/r" prId={pr.id} />)

  expect(await screen.findByText("出せない（入れ先が未受信）")).toBeTruthy()
  expect(screen.queryByRole("heading", { name: "頼んだこと" })).toBeNull()
  expect(screen.getByText("出せない（入れ先が未受信）")).toBeTruthy()
  expect(screen.getByText("衝突")).toBeTruthy()
  expect(screen.getByText("入れ先と衝突する: x.txt")).toBeTruthy()
  expect(screen.queryByText("マージ可")).toBeNull()
  expect(screen.getByRole("button", { name: "マージ" }).hasAttribute("disabled")).toBe(true)
})
