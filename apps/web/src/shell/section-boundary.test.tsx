import { expect, test } from "bun:test"
import { fireEvent, render } from "@testing-library/react"
import { SectionBoundary } from "@/shell/section-boundary"

/** broken のあいだは投げ、直したら描ける中身（やり直しを試す） */
function makeFlaky(state: { broken: boolean }) {
  return function Flaky() {
    if (state.broken) {
      throw new Error("壊れた")
    }

    return <p>読めた</p>
  }
}

test("中身が失敗したら理由を出し、もう一度読むと描き直す", async () => {
  const state = { broken: true }
  const Flaky = makeFlaky(state)
  const screen = render(
    <SectionBoundary>
      <Flaky />
    </SectionBoundary>,
  )

  expect(screen.getByText("読めなかった: Error: 壊れた")).toBeTruthy()

  state.broken = false
  fireEvent.click(screen.getByRole("button", { name: "もう一度読む" }))

  expect(await screen.findByText("読めた")).toBeTruthy()
})

test("読みこみ中は、そう出す", () => {
  const Waiting = () => {
    throw new Promise(() => null)
  }
  const screen = render(
    <SectionBoundary>
      <Waiting />
    </SectionBoundary>,
  )

  expect(screen.getByText("読みこみ中…")).toBeTruthy()
})
