import { parseProcessLockHolder } from "#/lock/parse-process-lock-holder"
import { readLockText } from "#/lock/read-lock-text"
import type { ProcessLockHolder } from "#/lock/types"

/** 鍵のファイルから持ち主の情報を読む。ファイルが無い・書きかけ・形が違うときは null */
export async function readProcessLockHolder(path: string): Promise<ProcessLockHolder | null> {
  return parseProcessLockHolder(await readLockText(path))
}
