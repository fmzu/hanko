import { getAuthor } from "@hanko/core/git/get-author"
import type { Author } from "@hanko/core/event/types"
import { readBody } from "@/read-body"
import type { CliInput } from "@/types"

/** Issue や PR を作るのに要るもの（書いた人・題・本文）を集める。題が無ければ本文を読む前に断る */
export async function readTitledDraft(
  input: CliInput,
): Promise<{ author: Author; title: string; body: string } | Error> {
  if (input.options.title === null) {
    return new Error("--title で題を指定してください")
  }

  const author = await getAuthor(input.cwd)

  if (author instanceof Error) {
    return author
  }

  const body = await readBody(input)

  if (body instanceof Error) {
    return body
  }

  return { author, title: input.options.title, body }
}
