import { expect, test } from "bun:test"
import { parseCliValues } from "@/parse-cli-values"

test("言葉の並びと指定の値に分け、知らない指定なら投げる", () => {
  const parsed = parseCliValues(["pr", "show", "abcd", "--json", "--body-file", "-"])

  expect(parsed.positionals).toEqual(["pr", "show", "abcd"])
  expect(parsed.values).toMatchObject({ json: true, "body-file": "-" })
  expect(() => parseCliValues(["--nope"])).toThrow()
})
