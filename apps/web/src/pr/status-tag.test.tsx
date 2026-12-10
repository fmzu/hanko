import { expect, test } from "bun:test"
import { render } from "@testing-library/react"
import { StatusTag } from "@/pr/status-tag"

test("待っている札はアイコンを回し、動きを減らす設定では止める", () => {
  const screen = render(<StatusTag tag={{ kind: "waiting", label: "確認待ち", detail: "" }} />)
  const icon = screen.container.querySelector("svg")

  expect(screen.container.textContent).toBe("確認待ち")
  expect(icon?.getAttribute("class")).toContain("animate-spin")
  expect(icon?.getAttribute("class")).toContain("motion-reduce:animate-none")
})

test("待っている札でなければアイコンを回さない", () => {
  const screen = render(<StatusTag tag={{ kind: "mergeable", label: "マージ可", detail: "" }} />)
  const icon = screen.container.querySelector("svg")

  expect(icon?.getAttribute("class")).not.toContain("animate-spin")
})

test("詳しい文があればマウスを乗せると出す", () => {
  const screen = render(
    <StatusTag tag={{ kind: "failed", label: "不合格", detail: "test が落ちた" }} />,
  )

  expect(screen.container.querySelector("span")?.getAttribute("title")).toBe("test が落ちた")
})
