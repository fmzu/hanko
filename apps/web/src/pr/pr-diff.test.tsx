import { expect, test } from "bun:test"
import { fireEvent } from "@testing-library/react"
import { PrDiff } from "@/pr/pr-diff"
import { fakeApi } from "@/test/fake-api"
import { renderWithQuery } from "@/test/render-with-query"

/** 1行だけ足した差分 */
function oneLineDiff(text: string): string {
  return [
    "diff --git a/a.txt b/a.txt",
    "--- a/a.txt",
    "+++ b/a.txt",
    "@@ -1 +1,2 @@",
    " x",
    `+${text}`,
  ].join("\n")
}

test("開くまで読まず、開いたら差分を出す", async () => {
  const requests = fakeApi(() => ({ diff: oneLineDiff("一行足した") }))
  const screen = renderWithQuery(<PrDiff repo="/r" prId="a1" headSha="1111" />)

  expect(requests).toEqual([])
  fireEvent.click(screen.getByRole("button", { name: "差分を開く" }))

  expect(await screen.findByText("一行足した")).toBeTruthy()
  expect(requests[0]).toMatchObject({ path: "/api/prs/diff" })
})

test("head が進んだら、開いている差分を読み直す", async () => {
  const head = { diff: oneLineDiff("古い") }
  fakeApi(() => head)
  const screen = renderWithQuery(<PrDiff repo="/r" prId="a1" headSha="1111" />)
  fireEvent.click(screen.getByRole("button", { name: "差分を開く" }))
  await screen.findByText("古い")

  head.diff = oneLineDiff("新しい")
  screen.rerender(<PrDiff repo="/r" prId="a1" headSha="2222" />)

  expect(await screen.findByText("新しい")).toBeTruthy()
})
