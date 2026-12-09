import { expect, test } from "bun:test"
import { parseCliArgs } from "@/parse-cli-args"

test("言葉の並びと指定に分ける。付いていない指定は null か false", () => {
  expect(parseCliArgs(["issue", "create", "--title", "題", "--json"])).toEqual({
    positionals: ["issue", "create"],
    options: {
      json: true,
      title: "題",
      body: null,
      bodyFile: null,
      all: false,
      remote: null,
      source: null,
      target: null,
      issue: null,
      verdict: null,
      interval: null,
      port: null,
      once: false,
      help: false,
      version: false,
    },
  })
})

test("--body-file と -h を読む", () => {
  const parsed = parseCliArgs(["issue", "comment", "abcd", "--body-file", "-", "-h"])

  expect(parsed instanceof Error ? null : parsed.options).toMatchObject({
    bodyFile: "-",
    help: true,
  })
})

test("知らない指定は Error", () => {
  expect(parseCliArgs(["issue", "list", "--bogus"])).toBeInstanceOf(Error)
})
