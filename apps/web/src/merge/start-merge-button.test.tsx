import { expect, test } from "bun:test"
import { fireEvent, waitFor } from "@testing-library/react"
import { StartMergeButton } from "@/merge/start-merge-button"
import { fakeApi } from "@/test/fake-api"
import { renderWithQuery } from "@/test/render-with-query"

test("選んだ順のまま頼み、始まったマージの ID を渡す", async () => {
  const requests = fakeApi(() => ({ job: { id: "job1" } }))
  const started: Array<string> = []
  const screen = renderWithQuery(
    <StartMergeButton
      repo="/r"
      prIds={["b2", "a1"]}
      label="マージ（2 件）"
      disabled={false}
      onStarted={(id) => started.push(id)}
    />,
  )

  fireEvent.click(screen.getByRole("button", { name: "マージ（2 件）" }))

  await waitFor(() => expect(started).toEqual(["job1"]))
  expect(requests[0]).toMatchObject({ method: "POST", path: "/api/merges" })
  expect(requests[0]?.body).toEqual({ repo: "/r", prIds: ["b2", "a1"] })
})

test("断られたら理由を出し、始まったことにしない", async () => {
  fakeApi(() => null)
  const started: Array<string> = []
  const screen = renderWithQuery(
    <StartMergeButton
      repo="/r"
      prIds={["a1"]}
      label="マージ"
      disabled={false}
      onStarted={(id) => started.push(id)}
    />,
  )

  fireEvent.click(screen.getByRole("button", { name: "マージ" }))

  await screen.findByText("見つからない")
  expect(started).toEqual([])
})

test("disabled なら、選んだ PR があっても押せない", () => {
  const screen = renderWithQuery(
    <StartMergeButton
      repo="/r"
      prIds={["a1"]}
      label="マージ"
      disabled={true}
      onStarted={() => null}
    />,
  )

  expect(screen.getByRole("button", { name: "マージ" }).hasAttribute("disabled")).toBe(true)
})
