import { expect, test } from "bun:test"
import { toStatusTags } from "@/pr/to-status-tags"
import { samplePrRow } from "@/test/sample-pr-row"

test("理由が無い開いた PR はマージできる", () => {
  expect(toStatusTags(samplePrRow("a1", "a"))).toEqual([
    { kind: "mergeable", label: "マージ可", detail: "" },
  ])
})

test("理由は種類ごとに1枚にまとめ、詳しい文は detail に並べる", () => {
  const pr = {
    ...samplePrRow("a1", "a"),
    approvable: false,
    problems: [
      { kind: "waiting" as const, message: "見回りを待つ" },
      { kind: "conflict" as const, message: "入れ先と衝突する: x.txt" },
      { kind: "waiting" as const, message: "確認がまだ流れていない" },
    ],
  }

  expect(toStatusTags(pr)).toEqual([
    { kind: "waiting", label: "確認待ち", detail: "見回りを待つ\n確認がまだ流れていない" },
    { kind: "conflict", label: "衝突", detail: "入れ先と衝突する: x.txt" },
  ])
})

test("マージ済み・閉じた PR はその状態だけ出す", () => {
  const merged = { ...samplePrRow("a1", "a"), state: "merged" as const, approvable: false }
  const closed = { ...samplePrRow("a1", "a"), state: "closed" as const, approvable: false }

  expect(toStatusTags(merged)[0]?.label).toBe("マージ済")
  expect(toStatusTags(closed)[0]?.label).toBe("閉じた")
})
