import { expect, test } from "bun:test"
import { render } from "@testing-library/react"
import { MarkdownImage } from "@/markdown/markdown-image"

test("画像を描かず、説明の文（無ければ URL）のリンクにする", () => {
  const screen = render(
    <div>
      <MarkdownImage src="https://example.com/a.png" alt="図" />
      <MarkdownImage src="https://example.com/b.png" alt="" />
    </div>,
  )

  expect(screen.container.querySelector("img")).toBeNull()
  expect(screen.getByRole("link", { name: "図" }).getAttribute("href")).toBe(
    "https://example.com/a.png",
  )
  expect(screen.getByRole("link", { name: "https://example.com/b.png" })).toBeTruthy()
})
