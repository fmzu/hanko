import { expect, test } from "bun:test"
import { waitFor } from "@testing-library/react"
import { MergeProgress } from "@/merge/merge-progress"
import { fakeApi } from "@/test/fake-api"
import { renderWithQuery } from "@/test/render-with-query"

/** 1件目は入り、2件目は止まったマージ。running の間は結果がまだ無い */
function progressApi(status: { value: "running" | "done" }) {
  return fakeApi((request) => {
    if (request.path !== "/api/merges/job1") {
      return { prs: [], failures: [] }
    }

    const merged = { status: "merged", reason: null, warning: null }
    const stopped = { status: "stopped", reason: "衝突", warning: null }
    const outcomes = status.value === "done" ? [merged, stopped] : []
    const job = { id: "job1", repo: "/r", prIds: ["a1", "b2"], status: status.value, outcomes }

    return { job: { ...job, warnings: [] } }
  })
}

test("1件ずつ題名と結果を出す。題名が分からない PR は ID の頭を出す", async () => {
  progressApi({ value: "done" })
  const screen = renderWithQuery(<MergeProgress jobId="job1" titles={{ a1: "ログイン" }} />)

  expect(await screen.findByText("1. ログイン: 入った")).toBeTruthy()
  expect(screen.getByText("2. b2: 止めた: 衝突")).toBeTruthy()
})

test("終わるまで 1 秒ごとに読み直す（一覧の読み直しは pr-board のテストで確かめる）", async () => {
  const status: { value: "running" | "done" } = { value: "running" }
  const requests = progressApi(status)
  const screen = renderWithQuery(<MergeProgress jobId="job1" titles={{}} />)

  await screen.findByText("まとめてマージ中…")
  expect(screen.getByText("1. a1: 待っている")).toBeTruthy()
  status.value = "done"

  await screen.findByText("まとめてマージが終わった", undefined, { timeout: 3000 })
  const polls = requests.filter((request) => request.path === "/api/merges/job1")
  expect(polls.length).toBeGreaterThanOrEqual(2)
})
