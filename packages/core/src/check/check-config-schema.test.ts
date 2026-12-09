import { expect, test } from "bun:test"
import { checkConfigSchema } from "#/check/check-config-schema"

test("setup と時間切れは省ける", () => {
  const parsed = checkConfigSchema.parse({
    checks: [{ name: "test", kind: "test", command: ["bun", "test"] }],
  })

  expect(parsed).toEqual({
    setup: [],
    checks: [{ name: "test", kind: "test", command: ["bun", "test"], timeoutSeconds: 1800 }],
  })
})

test("コマンドは引数の配列。文字列や空の配列、確認が1つも無い設定は断る", () => {
  expect(
    checkConfigSchema.safeParse({ checks: [{ name: "t", kind: "test", command: "bun test" }] })
      .success,
  ).toBe(false)
  expect(
    checkConfigSchema.safeParse({ checks: [{ name: "t", kind: "test", command: [] }] }).success,
  ).toBe(false)
  expect(checkConfigSchema.safeParse({ checks: [] }).success).toBe(false)
  expect(
    checkConfigSchema.safeParse({ checks: [{ name: "t", kind: "lint", command: ["x"] }] }).success,
  ).toBe(false)
})
