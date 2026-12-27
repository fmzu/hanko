import { expect, test } from "bun:test"
import { useMergeJob } from "@/merge/use-merge-job"
import { fakeApi } from "@/test/fake-api"
import { renderWithQuery } from "@/test/render-with-query"

/** フックの結果を文字にして出すだけの部品 */
function JobStatus(props: { jobId: string | null }) {
  const job = useMergeJob(props.jobId)

  return <p>{job.data?.status ?? "なし"}</p>
}

test("jobId が null なら読まない", async () => {
  const requests = fakeApi(() => null)
  const screen = renderWithQuery(<JobStatus jobId={null} />)

  expect(await screen.findByText("なし")).toBeTruthy()
  expect(requests).toEqual([])
})

test("始めたマージを読んで返す", async () => {
  const requests = fakeApi(() => ({
    job: { id: "job1", repo: "/r", prIds: [], status: "done", outcomes: [], warnings: [] },
  }))
  const screen = renderWithQuery(<JobStatus jobId="job1" />)

  expect(await screen.findByText("done")).toBeTruthy()
  expect(requests[0]).toMatchObject({ path: "/api/merges/job1" })
})

/** フックの失敗を文字にして出すだけの部品 */
function JobError(props: { jobId: string | null }) {
  const job = useMergeJob(props.jobId)

  return <p>{job.error?.message ?? "なし"}</p>
}

test("serve が起動し直して進み具合が無ければ、結果は一覧で確かめるよう知らせる", async () => {
  fakeApi(() => null)
  const screen = renderWithQuery(<JobError jobId="job1" />)

  expect(
    await screen.findByText("serve が起動し直したので、マージの結果は一覧で確かめる"),
  ).toBeTruthy()
})
