import { expect, test } from "bun:test"
import { fireEvent, render } from "@testing-library/react"
import { RepoPicker } from "@/repo/repo-picker"

const repos = [
  { path: "/work/app", name: "app" },
  { path: "/work/lib", name: "lib" },
]

test("選んでいるリポジトリの名前を出す", () => {
  const screen = render(<RepoPicker repos={repos} current="/work/lib" />)

  expect(screen.getByRole("combobox", { name: "リポジトリ" }).textContent).toBe("lib")
})

test("リポジトリが無ければそう出す", () => {
  const screen = render(<RepoPicker repos={[]} current={null} />)

  expect(screen.getByRole("combobox", { name: "リポジトリ" }).textContent).toBe("リポジトリが無い")
})

test("ほかのリポジトリを選ぶと、その PR の一覧へ移る", async () => {
  window.location.hash = ""

  const screen = render(<RepoPicker repos={repos} current="/work/app" />)
  const trigger = screen.getByRole("combobox", { name: "リポジトリ" })

  fireEvent.keyDown(trigger, { key: "Enter" })
  fireEvent.click(await screen.findByRole("option", { name: "lib" }))

  expect(window.location.hash).toBe("#/prs?repo=%2Fwork%2Flib")
})
