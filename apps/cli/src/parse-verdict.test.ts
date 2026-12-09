import { expect, test } from "bun:test"
import { parseVerdict } from "@/parse-verdict"

test("決まった判定だけを読む", () => {
  expect(parseVerdict("approve")).toBe("approve")
  expect(parseVerdict("request_changes")).toBe("request_changes")
  expect(parseVerdict("merge")).toBeInstanceOf(Error)
  expect(parseVerdict(null)).toBeInstanceOf(Error)
})
