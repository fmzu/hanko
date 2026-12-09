import { expect, test } from "bun:test"
import type { CheckRun } from "@hanko/core/check/types"
import { sampleCheckResult } from "@hanko/core/test/sample-check-result"
import { fireEvent } from "@testing-library/react"
import { CheckRuns } from "@/pr/check-runs"
import { fakeApi } from "@/test/fake-api"
import { renderWithQuery } from "@/test/render-with-query"

test("確認がまだ無ければ、そう出す", () => {
  const screen = renderWithQuery(<CheckRuns repo="/r" prId="a1" check={null} />)

  expect(screen.getByText("確認はまだ流れていない（serve の見回りを待つ）")).toBeTruthy()
})

test("コマンドごとの合否を並べ、開いたログだけ読む", async () => {
  const sample = sampleCheckResult()
  const timedOut: CheckRun = {
    name: "e2e",
    kind: "test",
    exitCode: null,
    passed: false,
    timedOut: true,
    durationMs: 60000,
    logFile: "1-e2e.log",
  }
  const check = { ...sample, status: "failed" as const, runs: [...sample.runs, timedOut] }
  const requests = fakeApi(() => ({ log: "時間切れのログ" }))
  const screen = renderWithQuery(<CheckRuns repo="/r" prId="a1" check={check} />)

  expect(screen.getByLabelText("合格")).toBeTruthy()
  expect(screen.getByText("時間切れ")).toBeTruthy()
  expect(requests).toEqual([])

  const e2eLogButton = screen.getAllByRole("button", { name: "ログを開く" })[1]

  if (e2eLogButton === undefined) {
    throw new Error("e2e のログを開くボタンが無い")
  }

  fireEvent.click(e2eLogButton)

  expect(await screen.findByText("時間切れのログ")).toBeTruthy()
  expect(requests).toHaveLength(1)
})
