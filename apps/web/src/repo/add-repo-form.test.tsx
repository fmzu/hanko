import { expect, test } from "bun:test"
import { fireEvent, waitFor } from "@testing-library/react"
import { AddRepoForm } from "@/repo/add-repo-form"
import { fakeApi } from "@/test/fake-api"
import { renderWithQuery } from "@/test/render-with-query"

test("入れたパスを登録し、入力欄を閉じて、登録したリポジトリの PR の一覧を開く", async () => {
  window.location.hash = ""

  const requests = fakeApi(() => ({ path: "/work/app" }))
  const screen = renderWithQuery(<AddRepoForm defaultOpen={true} />)
  const input = screen.getByLabelText("足すリポジトリのフォルダのパス")

  expect(screen.getByRole("button", { name: "追加" }).hasAttribute("disabled")).toBe(true)

  fireEvent.change(input, { target: { value: "/work/app" } })
  fireEvent.click(screen.getByRole("button", { name: "追加" }))

  await waitFor(() => expect(window.location.hash).toBe("#/prs?repo=%2Fwork%2Fapp"))
  expect(requests[0]).toMatchObject({
    method: "POST",
    path: "/api/repos",
    body: { path: "/work/app" },
  })
  expect(screen.queryByLabelText("足すリポジトリのフォルダのパス")).toBeNull()
})

test("登録できなければ理由を出す", async () => {
  fakeApi(() => null)

  const screen = renderWithQuery(<AddRepoForm defaultOpen={true} />)

  fireEvent.change(screen.getByLabelText("足すリポジトリのフォルダのパス"), {
    target: { value: "/nothing" },
  })
  fireEvent.click(screen.getByRole("button", { name: "追加" }))

  expect(await screen.findByText("見つからない")).toBeTruthy()
})

test("ふだんは「＋ リポジトリ」だけ出し、押すと入力欄を開き、✕ か Esc で閉じる", () => {
  fakeApi(() => null)
  const screen = renderWithQuery(<AddRepoForm defaultOpen={false} />)

  expect(screen.queryByLabelText("足すリポジトリのフォルダのパス")).toBeNull()
  fireEvent.click(screen.getByRole("button", { name: "リポジトリ" }))
  expect(screen.getByLabelText("足すリポジトリのフォルダのパス")).toBeTruthy()

  fireEvent.click(screen.getByRole("button", { name: "やめる" }))
  expect(screen.queryByLabelText("足すリポジトリのフォルダのパス")).toBeNull()

  fireEvent.click(screen.getByRole("button", { name: "リポジトリ" }))
  fireEvent.keyDown(screen.getByLabelText("足すリポジトリのフォルダのパス"), { key: "Escape" })
  expect(screen.queryByLabelText("足すリポジトリのフォルダのパス")).toBeNull()
})
