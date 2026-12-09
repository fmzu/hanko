import { expect, test } from "bun:test"
import { toCliOptions } from "@/to-cli-options"

test("無い指定は false か null にし、body-file は bodyFile にする", () => {
  expect(toCliOptions({ "body-file": "a.md", once: true })).toEqual({
    json: false,
    title: null,
    body: null,
    bodyFile: "a.md",
    all: false,
    remote: null,
    source: null,
    target: null,
    issue: null,
    verdict: null,
    interval: null,
    port: null,
    once: true,
    help: false,
    version: false,
  })
})
