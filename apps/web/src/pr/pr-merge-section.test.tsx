import { expect, test } from "bun:test"
import { fireEvent } from "@testing-library/react"
import { PrMergeSection } from "@/pr/pr-merge-section"
import { fakeApi } from "@/test/fake-api"
import { renderWithQuery } from "@/test/render-with-query"

test("その1件だけのマージを頼み、マージ済みになっても題名つきの結果を出し続ける", async () => {
  const requests = fakeApi((request) => {
    if (request.path === "/api/merges" && request.method === "POST") {
      return { job: { id: "job1" } }
    }

    if (request.path === "/api/merges/job1") {
      const outcome = { status: "merged", reason: null, warning: null }
      const job = { id: "job1", prIds: ["a1"], status: "done", outcomes: [outcome] }
      return { job: { ...job, repo: "/r", warnings: [] } }
    }

    return null
  })
  const screen = renderWithQuery(
    <PrMergeSection
      repo="/r"
      prId="a1"
      title="ログイン"
      mergeable={true}
      isOpen={true}
      summary={null}
      status={null}
    />,
  )

  fireEvent.click(screen.getByRole("button", { name: "マージ" }))

  expect(await screen.findByText(/1\. ログイン: 入った/)).toBeTruthy()

  screen.rerender(
    <PrMergeSection
      repo="/r"
      prId="a1"
      title="ログイン"
      mergeable={false}
      isOpen={false}
      summary={null}
      status={null}
    />,
  )

  expect(screen.getByText(/1\. ログイン: 入った/)).toBeTruthy()
  expect(screen.queryByRole("button", { name: "マージ" })).toBeNull()
  expect(requests.find((request) => request.method === "POST")?.body).toEqual({
    repo: "/r",
    prIds: ["a1"],
  })
})

test("マージできないときは押せない", () => {
  fakeApi(() => null)

  const screen = renderWithQuery(
    <PrMergeSection
      repo="/r"
      prId="a1"
      title="ログイン"
      mergeable={false}
      isOpen={true}
      summary={null}
      status={null}
    />,
  )

  expect(screen.getByRole("button", { name: "マージ" }).hasAttribute("disabled")).toBe(true)
})

test("マージ済みの PR ではボタンを出さない", () => {
  fakeApi(() => null)

  const screen = renderWithQuery(
    <PrMergeSection
      repo="/r"
      prId="a1"
      title="ログイン"
      mergeable={false}
      isOpen={false}
      summary={null}
      status={null}
    />,
  )

  expect(screen.queryByRole("button", { name: "マージ" })).toBeNull()
})

test("見出しを左に、ボタンを同じ行に出す", () => {
  fakeApi(() => null)

  const screen = renderWithQuery(
    <PrMergeSection
      repo="/r"
      prId="a1"
      title="ログイン"
      mergeable={true}
      isOpen={true}
      summary={<h2>ログイン</h2>}
      status={<span>マージ可</span>}
    />,
  )
  const heading = screen.getByRole("heading", { name: "ログイン" })
  const button = screen.getByRole("button", { name: "マージ" })

  expect(heading.parentElement?.parentElement).toBe(button.closest(".justify-between"))
})
