import { expect, test } from "bun:test"
import { render } from "@testing-library/react"
import { BackLink } from "@/shell/back-link"

test("一覧へのリンクを、矢印のアイコンつきで出す", () => {
  const screen = render(<BackLink href="#/prs?repo=%2Fr">PR 一覧</BackLink>)
  const link = screen.getByRole("link", { name: "PR 一覧" })

  expect(link.getAttribute("href")).toBe("#/prs?repo=%2Fr")
  expect(link.querySelector("svg")).toBeTruthy()
})
