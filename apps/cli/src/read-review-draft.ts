import type { ReviewVerdict } from "@hanko/core/event/types"
import { parseVerdict } from "@/parse-verdict"
import { readBody } from "@/read-body"
import type { CliInput } from "@/types"

/** レビューの判定と本文を読む。判定が正しくなければ、本文を読む前に断る。本文は空でもよい */
export async function readReviewDraft(
  input: CliInput,
): Promise<{ verdict: ReviewVerdict; body: string } | Error> {
  const verdict = parseVerdict(input.options.verdict)

  if (verdict instanceof Error) {
    return verdict
  }

  const body = await readBody(input)

  if (body instanceof Error) {
    return body
  }

  return { verdict, body }
}
