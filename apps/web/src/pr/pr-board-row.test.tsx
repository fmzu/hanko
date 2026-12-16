import { expect, test } from "bun:test"
import { sampleCheckResult } from "@hanko/core/test/sample-check-result"
import { fireEvent, render } from "@testing-library/react"
import type { ReactNode } from "react"
import { PrBoardRow } from "@/pr/pr-board-row"
import { samplePrRow } from "@/test/sample-pr-row"

/** 表の行は表の中でしか描けないので包む */
function inTable(row: ReactNode) {
  return render(
    <table>
      <tbody>{row}</tbody>
    </table>,
  )
}

test("選んでいればチェックを付け、押したら知らせる", () => {
  const toggles: Array<string> = []
  const screen = inTable(
    <PrBoardRow
      repo="/r"
      pr={samplePrRow("a1", "ログイン")}
      checked={true}
      locked={false}
      onToggle={() => toggles.push("a1")}
    />,
  )

  fireEvent.click(screen.getByRole("checkbox", { name: "ログイン を選ぶ" }))

  expect(screen.getByRole("checkbox").getAttribute("aria-checked")).toBe("true")
  expect(toggles).toEqual(["a1"])
  expect(screen.getByRole("link", { name: "ログイン" }).getAttribute("href")).toBe(
    "#/prs/a1?repo=%2Fr",
  )
})

test("マージできない PR はチェックできず、理由と目印を出す", () => {
  const check = {
    ...sampleCheckResult(),
    marks: { touchesTests: true, touchesCheckConfig: false, touchesScripts: false },
  }
  const pr = {
    ...samplePrRow("b2", "検索"),
    check,
    problems: [{ kind: "conflict" as const, message: "入れ先と衝突する: x.txt" }],
    approvable: false,
  }
  const screen = inTable(
    <PrBoardRow repo="/r" pr={pr} checked={false} locked={false} onToggle={() => null} />,
  )

  expect(screen.getByRole("checkbox", { name: "検索 を選ぶ" }).hasAttribute("disabled")).toBe(true)
  expect(screen.getByText("衝突").getAttribute("title")).toBe("入れ先と衝突する: x.txt")
  expect(screen.getByText("テスト書きかえ")).toBeTruthy()
})

test("開いていない PR は状態を添える", () => {
  const pr = { ...samplePrRow("c3", "古い"), state: "merged" as const, approvable: false }
  const screen = inTable(
    <PrBoardRow repo="/r" pr={pr} checked={false} locked={false} onToggle={() => null} />,
  )

  expect(screen.getByText(/（merged）/)).toBeTruthy()
})

test("まとめてマージの最中は、選んだ PR もチェックを変えられない", () => {
  const screen = inTable(
    <PrBoardRow
      repo="/r"
      pr={samplePrRow("a1", "ログイン")}
      checked={true}
      locked={true}
      onToggle={() => null}
    />,
  )

  expect(screen.getByRole("checkbox", { name: "ログイン を選ぶ" }).hasAttribute("disabled")).toBe(
    true,
  )
})
