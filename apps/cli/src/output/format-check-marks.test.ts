import { expect, test } from "bun:test"
import { formatCheckMarks } from "@/output/format-check-marks"

test("何も触っていなければ null", () => {
  expect(
    formatCheckMarks({ touchesTests: false, touchesCheckConfig: false, touchesScripts: false }),
  ).toBeNull()
})

test("触ったものを並べる", () => {
  expect(
    formatCheckMarks({ touchesTests: true, touchesCheckConfig: true, touchesScripts: true }),
  ).toBe("  目印: テストを変えた・確認の設定を変えた・package.json の scripts を変えた")
})
