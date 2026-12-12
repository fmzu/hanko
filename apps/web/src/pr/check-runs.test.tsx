import { expect, test } from "bun:test"
import type { CheckRun } from "@hanko/core/check/types"
import { sampleCheckResult } from "@hanko/core/test/sample-check-result"
import { fireEvent } from "@testing-library/react"
import { CheckRuns } from "@/pr/check-runs"
import { fakeApi } from "@/test/fake-api"
import { renderWithQuery } from "@/test/render-with-query"

test("確認がまだ無ければ、そう出す", () => {
  const screen = renderWithQuery(<CheckRuns repo="/r" prId="a1" check={null} pending={true} />)

  expect(screen.getByLabelText("確認待ち")).toBeTruthy()
})

test("通らなかった確認は最初からログを開き、通ったものは見出しを押すと開く", async () => {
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
  const requests = fakeApi((request) => ({ log: `ログ ${request.search}` }))
  const screen = renderWithQuery(<CheckRuns repo="/r" prId="a1" check={check} pending={false} />)

  expect(screen.getByLabelText("合格")).toBeTruthy()
  expect(screen.getByText("時間切れ")).toBeTruthy()
  expect(await screen.findByText(/1-e2e\.log/)).toBeTruthy()
  expect(requests).toHaveLength(1)

  const passedHeader = screen.getAllByRole("button")[0]

  if (passedHeader === undefined) {
    throw new Error("通った確認の見出しが無い")
  }

  expect(passedHeader.getAttribute("aria-expanded")).toBe("false")
  fireEvent.click(passedHeader)

  await screen.findAllByText(/ログ /)
  expect(requests).toHaveLength(2)
  expect(passedHeader.getAttribute("aria-expanded")).toBe("true")
})

test("名前と種類が同じなら種類を重ねて出さず、目印が無ければ目印の行を出さない", () => {
  const sample = sampleCheckResult()
  const run: CheckRun = {
    name: "test",
    kind: "test",
    exitCode: 0,
    passed: true,
    timedOut: false,
    durationMs: 1200,
    logFile: "0-test.log",
  }
  const check = {
    ...sample,
    marks: { touchesTests: false, touchesCheckConfig: false, touchesScripts: false },
    runs: [run],
  }
  const screen = renderWithQuery(<CheckRuns repo="/r" prId="a1" check={check} pending={false} />)

  expect(screen.getByText("1.2 秒")).toBeTruthy()
  expect(screen.queryByText(/目印/)).toBeNull()
})

test("確認を待っている間は、回るアイコンを出し、残っている結果を灰色にする", () => {
  const check = sampleCheckResult()
  const screen = renderWithQuery(<CheckRuns repo="/r" prId="a1" check={check} pending={true} />)

  expect(screen.getByLabelText("確認待ち")).toBeTruthy()
  expect(screen.getByLabelText("合格").closest(".opacity-50")).not.toBeNull()
})
