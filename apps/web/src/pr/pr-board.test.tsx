import { expect, test } from "bun:test"
import { fireEvent, waitFor } from "@testing-library/react"
import { PrBoard } from "@/pr/pr-board"
import { fakeApi } from "@/test/fake-api"
import { renderWithQuery } from "@/test/render-with-query"
import { samplePrRow } from "@/test/sample-pr-row"

/** 2件の PR と、マージできない1件を出す一覧。マージを始めたら、すぐ終わったことにする */
function boardApi(merged: { done: boolean }) {
  const blocked = {
    ...samplePrRow("c3", "壊れた"),
    problems: [{ kind: "failed" as const, message: "確認に通っていない（不合格）" }],
    approvable: false,
  }

  return fakeApi((request) => {
    if (request.path === "/api/prs") {
      const prs = [samplePrRow("a1", "ログイン"), samplePrRow("b2", "検索"), blocked]
      return { prs: merged.done ? [blocked] : prs, failures: [] }
    }

    if (request.path === "/api/merges" && request.method === "POST") {
      merged.done = true
      return { job: { id: "job1" } }
    }

    if (request.path === "/api/merges/job1") {
      const outcome = { status: "merged", reason: null, warning: null }
      const job = { id: "job1", prIds: ["b2", "a1"], status: "done", outcomes: [outcome, outcome] }
      return { job: { ...job, repo: "/r", warnings: [] } }
    }

    return null
  })
}

test("チェックを付けた順にマージを頼み、終わったら題名つきで結果を出して一覧を読み直す", async () => {
  const requests = boardApi({ done: false })
  const screen = renderWithQuery(<PrBoard repo="/r" />)

  fireEvent.click(await screen.findByRole("checkbox", { name: "検索 を選ぶ" }))
  fireEvent.click(screen.getByRole("checkbox", { name: "ログイン を選ぶ" }))
  fireEvent.click(screen.getByRole("button", { name: "マージ（2 件）" }))

  await screen.findByText("まとめてマージが終わった")
  const posted = requests.find((request) => request.method === "POST")
  expect(posted?.body).toEqual({ repo: "/r", prIds: ["b2", "a1"] })
  expect(await screen.findByText(/1\. 検索: 入った/)).toBeTruthy()
  expect(screen.getByText(/2\. ログイン: 入った/)).toBeTruthy()
  await waitFor(() => expect(screen.queryByRole("link", { name: "検索" })).toBeNull())
})

test("マージできない PR はチェックできず、何も選ばなければ案内を出してマージを始められない", async () => {
  boardApi({ done: false })
  const screen = renderWithQuery(<PrBoard repo="/r" />)

  const blocked = await screen.findByRole("checkbox", { name: "壊れた を選ぶ" })
  expect(blocked.hasAttribute("disabled")).toBe(true)
  expect(screen.getByRole("button", { name: "マージ（0 件）" }).hasAttribute("disabled")).toBe(true)
  expect(screen.getByText(/マージする PR に、入れたい順にチェックを付けてください/)).toBeTruthy()
  expect(screen.getByText("確認失敗")).toBeTruthy()
})
