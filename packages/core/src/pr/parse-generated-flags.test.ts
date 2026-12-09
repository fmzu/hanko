import { expect, test } from "bun:test"
import { parseGeneratedFlags } from "#/pr/parse-generated-flags"

test("付いている・外してある・書かれていない を分ける", () => {
  const output = [
    "dist/a.js",
    "linguist-generated",
    "set",
    "gen/b.ts",
    "linguist-generated",
    "true",
    "bun.lock",
    "linguist-generated",
    "false",
    "old.lock",
    "linguist-generated",
    "unset",
    "src/c.ts",
    "linguist-generated",
    "unspecified",
    "",
  ].join("\0")

  expect(parseGeneratedFlags(output)).toEqual({
    "dist/a.js": true,
    "gen/b.ts": true,
    "bun.lock": false,
    "old.lock": false,
  })
})

test("出力が空なら空", () => {
  expect(parseGeneratedFlags("")).toEqual({})
})
