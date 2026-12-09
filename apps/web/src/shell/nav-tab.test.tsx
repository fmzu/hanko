import { expect, test } from "bun:test"
import { render } from "@testing-library/react"
import { NavTab } from "@/shell/nav-tab"

test("その区切りの一覧へのリンクにし、今いる区切りなら印を付ける", () => {
  const route = { repo: "/r", view: "issues" as const, id: null }
  const screen = render(
    <nav>
      <NavTab route={route} active={true} label="Issue" />
      <NavTab route={{ ...route, view: "prs" }} active={false} label="PR" />
    </nav>,
  )
  const active = screen.getByRole("link", { name: "Issue" })
  const other = screen.getByRole("link", { name: "PR" })

  expect(active.getAttribute("href")).toBe("#/issues?repo=%2Fr")
  expect(active.getAttribute("aria-current")).toBe("page")
  expect(other.getAttribute("aria-current")).toBeNull()
})
