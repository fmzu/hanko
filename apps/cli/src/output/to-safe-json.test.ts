import { expect, test } from "bun:test"
import { toSafeJson } from "@/output/to-safe-json"

test("C1 の制御文字を、JSON の値を変えずに見える形にする", () => {
  const json = toSafeJson({ title: "a\u009bb\u001bc" })

  expect(json).not.toMatch(/[\u0000-\u0009\u000b-\u001f\u007f-\u009f]/)
  expect(JSON.parse(json)).toEqual({ title: "a\u009bb\u001bc" })
})
