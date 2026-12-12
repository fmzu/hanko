import { expect, test } from "bun:test"
import { toMarkLabels } from "@/pr/to-mark-labels"

test("触ったものの目印だけ並べ、判定できなければそう出す", () => {
  expect(toMarkLabels(null)).toEqual(["目印を判定できなかった"])
  expect(
    toMarkLabels({ touchesTests: true, touchesCheckConfig: false, touchesScripts: true }),
  ).toEqual(["テスト書きかえ", "スクリプト変更"])
})
