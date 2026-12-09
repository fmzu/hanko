import { expect, test } from "bun:test"
import { render } from "@testing-library/react"
import { IssueLink } from "@/pr/issue-link"

test("紐づく Issue の題名で、その Issue の詳細へリンクする", () => {
  const screen = render(<IssueLink repo="/r" issueId="abcdef0123" title="ログインを直す" />)
  const link = screen.getByRole("link", { name: "Issue: ログインを直す" })

  expect(link.getAttribute("href")).toBe("#/issues/abcdef0123?repo=%2Fr")
})

test("題名が読めなければ ID の頭を出し、紐づいていなければ何も出さない", () => {
  const screen = render(<IssueLink repo="/r" issueId="abcdef0123" title={null} />)
  expect(screen.getByRole("link", { name: "Issue: abcdef0" })).toBeTruthy()

  const empty = render(<IssueLink repo="/r" issueId={null} title={null} />)
  expect(empty.container.innerHTML).toBe("")
})
