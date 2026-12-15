import { expect, test } from "bun:test"
import { render } from "@testing-library/react"
import { MarkdownLink } from "@/markdown/markdown-link"

test("別のタブで開き、開いた先に元のページを渡さない", () => {
  const screen = render(<MarkdownLink href="https://example.com">見る</MarkdownLink>)
  const link = screen.getByRole("link", { name: "見る" })

  expect(link.getAttribute("href")).toBe("https://example.com")
  expect(link.getAttribute("target")).toBe("_blank")
  expect(link.getAttribute("rel")).toBe("noreferrer")
})
