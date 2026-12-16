import { processLockHolderSchema } from "#/lock/process-lock-holder-schema"
import type { ProcessLockHolder } from "#/lock/types"

/** 鍵のファイルの中身から持ち主の情報を読む。中身が無い・書きかけ・形が違うときは null */
export function parseProcessLockHolder(text: string | null): ProcessLockHolder | null {
  if (text === null) {
    return null
  }

  try {
    const parsed = processLockHolderSchema.safeParse(JSON.parse(text))

    return parsed.success ? parsed.data : null
  } catch {
    return null
  }
}
