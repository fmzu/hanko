import { expect, test } from "bun:test"
import { toEscapeBytes } from "@/diff/to-escape-bytes"

test("8進はそのバイト、n や引用符は決まった文字のバイト", () => {
  expect(toEscapeBytes("346")).toEqual([0o346])
  expect(toEscapeBytes("n")).toEqual([10])
  expect(toEscapeBytes('"')).toEqual([34])
  expect(toEscapeBytes("\\")).toEqual([92])
})
