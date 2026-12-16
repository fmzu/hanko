import { expect, test } from "bun:test"
import { fireEvent, waitFor } from "@testing-library/react"
import { MergeButton } from "@/merge/merge-button"
import { fakeApi } from "@/test/fake-api"
import { renderWithQuery } from "@/test/render-with-query"

/** 始めたら job1 を返し、読むたびに status の今の値で答えるにせの API */
function mergeApi(status: { value: "running" | "done" }, outcomes: ReadonlyArray<object>) {
  return fakeApi((request) => {
    if (request.path === "/api/merges" && request.method === "POST") {
      return { job: { id: "job1" } }
    }

    if (request.path === "/api/merges/job1") {
      const done = status.value === "done"
      const job = { id: "job1", repo: "/r", prIds: ["b2", "a1"], status: status.value }
      return { job: { ...job, outcomes: done ? outcomes : [], warnings: [] } }
    }

    return null
  })
}

const mergedA = { prId: "a1", status: "merged", mergeSha: "m", reason: null, warning: null }
const mergedB = { ...mergedA, prId: "b2" }

test("選んだ順のまま頼み、走っている間は「マージ中」、全部入ったら「マージした」にする", async () => {
  const status: { value: "running" | "done" } = { value: "running" }
  const requests = mergeApi(status, [mergedB, mergedA])
  const started: Array<string> = []
  const screen = renderWithQuery(
    <MergeButton
      repo="/r"
      prIds={["b2", "a1"]}
      label="マージ（2 件）"
      disabled={false}
      titles={{}}
      onStarted={() => started.push("started")}
      onFinished={() => null}
      hiddenUntilStarted={false}
    />,
  )

  fireEvent.click(screen.getByRole("button", { name: "マージ（2 件）" }))

  expect(await screen.findByRole("button", { name: "マージ中" })).toBeTruthy()
  expect(started).toEqual(["started"])
  expect(requests[0]?.body).toEqual({ repo: "/r", prIds: ["b2", "a1"] })
  status.value = "done"
  const done = await screen.findByRole("button", { name: "マージした" }, { timeout: 3000 })
  expect(done.hasAttribute("disabled")).toBe(true)
})

test("止まった PR があれば、ボタンを元に戻し、隣に題名と理由を出す", async () => {
  const stopped = { ...mergedA, status: "stopped", mergeSha: null, reason: "衝突" }
  mergeApi({ value: "done" }, [mergedB, stopped])
  const screen = renderWithQuery(
    <MergeButton
      repo="/r"
      prIds={["b2", "a1"]}
      label="マージ"
      disabled={false}
      titles={{ a1: "ログイン" }}
      onStarted={() => null}
      onFinished={() => null}
      hiddenUntilStarted={false}
    />,
  )

  fireEvent.click(screen.getByRole("button", { name: "マージ" }))

  expect(await screen.findByText("ログイン: 止めた: 衝突")).toBeTruthy()
  await waitFor(() => expect(screen.getByRole("button", { name: "マージ" })).toBeTruthy())
})

test("頼む直前に始まったと知らせ、断られたら理由を出して終わったと知らせる", async () => {
  fakeApi(() => null)
  const started: Array<string> = []
  const screen = renderWithQuery(
    <MergeButton
      repo="/r"
      prIds={["a1"]}
      label="マージ"
      disabled={false}
      titles={{}}
      onStarted={() => started.push("started")}
      onFinished={() => started.push("finished")}
      hiddenUntilStarted={false}
    />,
  )

  fireEvent.click(screen.getByRole("button", { name: "マージ" }))

  await screen.findByText("見つからない")
  expect(started).toEqual(["started", "finished"])
})

test("disabled なら、選んだ PR があっても押せない", () => {
  const screen = renderWithQuery(
    <MergeButton
      repo="/r"
      prIds={["a1"]}
      label="マージ"
      disabled={true}
      titles={{}}
      onStarted={() => null}
      onFinished={() => null}
      hiddenUntilStarted={false}
    />,
  )

  expect(screen.getByRole("button", { name: "マージ" }).hasAttribute("disabled")).toBe(true)
})

test("hiddenUntilStarted なら、始めるまでは何も出さない", () => {
  const screen = renderWithQuery(
    <MergeButton
      repo="/r"
      prIds={["a1"]}
      label="マージ"
      disabled={true}
      titles={{}}
      onStarted={() => null}
      onFinished={() => null}
      hiddenUntilStarted={true}
    />,
  )

  expect(screen.queryByRole("button")).toBeNull()
})
