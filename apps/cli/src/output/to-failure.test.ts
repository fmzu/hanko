import { expect, test } from "bun:test"
import { toFailure } from "@/output/to-failure"

test("人が読むときは理由を標準エラーへ出し、終了コードは 1", () => {
  expect(toFailure({ json: false }, new Error("だめ"))).toEqual({
    exitCode: 1,
    stdout: "",
    stderr: "エラー: だめ\n",
  })
})

test("--json なら理由を JSON で標準出力へ", () => {
  const result = toFailure({ json: true }, new Error("だめ"))

  expect(result.exitCode).toBe(1)
  expect(JSON.parse(result.stdout)).toEqual({ ok: false, error: "だめ" })
})

test("理由の制御文字は端末に出さない", () => {
  expect(toFailure({ json: false }, new Error("\u001b[2J")).stderr).not.toContain("\u001b")
  expect(toFailure({ json: true }, new Error("\u009b")).stdout).not.toContain("\u009b")
})
