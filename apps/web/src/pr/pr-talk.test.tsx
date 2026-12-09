import { expect, test } from "bun:test"
import { samplePr } from "@hanko/core/test/sample-pr"
import { render } from "@testing-library/react"
import { PrTalk } from "@/pr/pr-talk"

const author = { name: "藤", email: "a@example.com" }

test("レビューとコメントを、書かれた順に並べる", () => {
  const pr = samplePr({
    reviews: [
      { id: "r1", author, at: "2026-12-01T02:00:00.000Z", verdict: "approve", body: "よさそう" },
    ],
    comments: [{ id: "c1", author, at: "2026-12-01T01:00:00.000Z", body: "ここ直して" }],
  })
  const screen = render(<PrTalk pr={pr} />)
  const bodies = screen.getAllByText(/よさそう|ここ直して/).map((element) => element.textContent)

  expect(bodies).toEqual(["ここ直して", "よさそう"])
  expect(screen.getByText(/レビュー（approve）・藤・/)).toBeTruthy()
})

test("まだ何も無ければそう出す", () => {
  const screen = render(<PrTalk pr={samplePr({})} />)

  expect(screen.getByText("まだ無い")).toBeTruthy()
})
