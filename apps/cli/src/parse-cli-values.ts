import { parseArgs } from "node:util"

const optionSpec = {
  json: { type: "boolean" },
  title: { type: "string" },
  body: { type: "string" },
  "body-file": { type: "string" },
  all: { type: "boolean" },
  remote: { type: "string" },
  source: { type: "string" },
  target: { type: "string" },
  issue: { type: "string" },
  verdict: { type: "string" },
  interval: { type: "string" },
  port: { type: "string" },
  once: { type: "boolean" },
  help: { type: "boolean", short: "h" },
  version: { type: "boolean", short: "v" },
} as const

/** 引数を、言葉の並びと指定の値に分ける（node:util の parseArgs）。知らない指定があれば投げる */
export function parseCliValues(argv: ReadonlyArray<string>) {
  return parseArgs({
    args: Array.from(argv),
    options: optionSpec,
    allowPositionals: true,
    strict: true,
  })
}
