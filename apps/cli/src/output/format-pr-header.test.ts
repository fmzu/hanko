import { expect, test } from "bun:test"
import { formatPrHeader } from "@/output/format-pr-header"
import { samplePr } from "@hanko/core/test/sample-pr"

test("題・ID・ブランチ・Issue・状態・作った人を1行ずつ出す", () => {
  const header = formatPrHeader(samplePr({ title: "直す" }))

  expect(header.split("\n")).toEqual([
    "直す",
    `ID: ${"b".repeat(32)}`,
    `ブランチ: feature → main  head ${"1".repeat(12)}`,
    "Issue: なし",
    "状態: open",
    "作成: A <a@example.com>  2026-12-01T00:00:00.000Z",
  ])
})

test("マージ済みなら入ったコミットを添え、題の改行は1行にする", () => {
  const header = formatPrHeader(
    samplePr({ title: "直す\n偽の行", state: "merged", mergedSha: "9".repeat(40) }),
  )

  expect(header.split("\n")).toHaveLength(6)
  expect(header).toContain(`状態: merged  ${"9".repeat(12)} に入った`)
})
