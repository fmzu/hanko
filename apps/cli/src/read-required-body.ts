import { readBody } from "@/read-body"
import type { CliInput } from "@/types"

/** 空ではいけない本文（コメントなど）を読む。空なら、置き場とやりとりする前に断る */
export async function readRequiredBody(input: CliInput): Promise<string | Error> {
  const body = await readBody(input)

  if (body === "") {
    return new Error("--body か --body-file で本文を指定してください")
  }

  return body
}
