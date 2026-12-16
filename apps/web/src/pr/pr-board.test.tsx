import { expect, test } from "bun:test"
import { fireEvent, waitFor } from "@testing-library/react"
import { PrBoard } from "@/pr/pr-board"
import { fakeApi } from "@/test/fake-api"
import { renderWithQuery } from "@/test/render-with-query"
import { samplePrRow } from "@/test/sample-pr-row"

/** 2件の PR と、マージできない1件を出す一覧。マージを始めたら、すぐ終わったことにする */
function boardApi(merged: { done: boolean; running?: boolean }) {
  const blocked = {
    ...samplePrRow("c3", "壊れた"),
    problems: [{ kind: "failed" as const, message: "確認に通っていない（不合格）" }],
    approvable: false,
  }

  return fakeApi((request) => {
    if (request.path === "/api/prs") {
      const prs = [samplePrRow("a1", "ログイン"), samplePrRow("b2", "検索"), blocked]
      return { prs: merged.done && merged.running !== true ? [blocked] : prs, failures: [] }
    }

    if (request.path === "/api/merges" && request.method === "POST") {
      merged.done = true
      return { job: { id: "job1" } }
    }

    if (request.path === "/api/merges/job1") {
      const outcome = { status: "merged", reason: null, warning: null }
      const status = merged.running === true ? "running" : "done"
      const outcomes = merged.running === true ? [] : [outcome, outcome]
      const job = { id: "job1", prIds: ["a1", "b2"], status, outcomes }
      return { job: { ...job, repo: "/r", warnings: [] } }
    }

    return null
  })
}

test("一覧の上から順にマージを頼み、全部入ったらボタンを「マージした」にして一覧を読み直す", async () => {
  const requests = boardApi({ done: false })
  const screen = renderWithQuery(<PrBoard repo="/r" />)

  fireEvent.click(await screen.findByRole("checkbox", { name: "検索 を選ぶ" }))
  fireEvent.click(screen.getByRole("checkbox", { name: "ログイン を選ぶ" }))
  fireEvent.click(screen.getByRole("button", { name: "マージ（2 件）" }))

  expect(await screen.findByRole("button", { name: "マージした" })).toBeTruthy()
  const posted = requests.find((request) => request.method === "POST")
  expect(posted?.body).toEqual({ repo: "/r", prIds: ["a1", "b2"] })
  await waitFor(() => expect(screen.queryByRole("link", { name: "検索" })).toBeNull())
})

test("マージできない PR はチェックできず、何も選ばなければマージを始められない", async () => {
  boardApi({ done: false })
  const screen = renderWithQuery(<PrBoard repo="/r" />)

  const blocked = await screen.findByRole("checkbox", { name: "壊れた を選ぶ" })
  expect(blocked.hasAttribute("disabled")).toBe(true)
  expect(screen.getByRole("button", { name: "マージ" }).hasAttribute("disabled")).toBe(true)
  expect(screen.getByText("確認失敗")).toBeTruthy()
})

test("マージの最中は、選んだ PR のチェックを付けたまま変えられなくする", async () => {
  boardApi({ done: false, running: true })
  const screen = renderWithQuery(<PrBoard repo="/r" />)

  fireEvent.click(await screen.findByRole("checkbox", { name: "ログイン を選ぶ" }))
  fireEvent.click(screen.getByRole("button", { name: "マージ（1 件）" }))

  await screen.findByRole("button", { name: "マージ中" })
  const login = screen.getByRole("checkbox", { name: "ログイン を選ぶ" })
  expect(login.getAttribute("aria-checked")).toBe("true")
  expect(login.hasAttribute("disabled")).toBe(true)
  expect(screen.getByRole("checkbox", { name: "検索 を選ぶ" }).hasAttribute("disabled")).toBe(true)
})
