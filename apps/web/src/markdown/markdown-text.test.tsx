import { expect, test } from "bun:test"
import { render } from "@testing-library/react"
import { MarkdownText } from "@/markdown/markdown-text"

test("見出し・箇条書き・コード・表を、記号のままでなく形にして出す", () => {
  const text = [
    "## 変えたこと",
    "",
    "- `parseAmount` を直した",
    "",
    "| 前 | 後 |",
    "| - | - |",
    "| 1 | 2 |",
  ].join("\n")
  const screen = render(<MarkdownText text={text} />)

  expect(screen.getByRole("heading", { name: "変えたこと" })).toBeTruthy()
  expect(screen.getByRole("listitem").textContent).toBe("parseAmount を直した")
  expect(screen.getByText("parseAmount").tagName).toBe("CODE")
  expect(screen.getByRole("table")).toBeTruthy()
  expect(screen.queryByText(/##/)).toBeNull()
})

test("本文の中の HTML は動かさず、javascript: のリンクは消す", () => {
  const text = '<img src=x onerror="alert(1)">\n\n[押す](javascript:alert(1))'
  const screen = render(<MarkdownText text={text} />)

  expect(screen.container.querySelector("img")).toBeNull()
  expect(screen.getByText("押す").getAttribute("href")).toBe("")
})
