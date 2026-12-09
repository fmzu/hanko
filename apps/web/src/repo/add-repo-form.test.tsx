import { expect, test } from "bun:test"
import { fireEvent, waitFor } from "@testing-library/react"
import { AddRepoForm } from "@/repo/add-repo-form"
import { fakeApi } from "@/test/fake-api"
import { renderWithQuery } from "@/test/render-with-query"

test("入れたパスを登録し、登録したリポジトリの PR の一覧を開く", async () => {
  window.location.hash = ""

  const requests = fakeApi(() => ({ path: "/work/app" }))
  const screen = renderWithQuery(<AddRepoForm />)
  const input = screen.getByPlaceholderText("足すリポジトリのフォルダのパス")

  expect(screen.getByRole("button", { name: "登録" }).hasAttribute("disabled")).toBe(true)

  fireEvent.change(input, { target: { value: "/work/app" } })
  fireEvent.click(screen.getByRole("button", { name: "登録" }))

  await waitFor(() => expect(window.location.hash).toBe("#/prs?repo=%2Fwork%2Fapp"))
  expect(requests[0]).toMatchObject({
    method: "POST",
    path: "/api/repos",
    body: { path: "/work/app" },
  })
  expect(input.getAttribute("value")).toBe("")
})

test("登録できなければ理由を出す", async () => {
  fakeApi(() => null)

  const screen = renderWithQuery(<AddRepoForm />)

  fireEvent.change(screen.getByPlaceholderText("足すリポジトリのフォルダのパス"), {
    target: { value: "/nothing" },
  })
  fireEvent.click(screen.getByRole("button", { name: "登録" }))

  expect(await screen.findByText("見つからない")).toBeTruthy()
})
