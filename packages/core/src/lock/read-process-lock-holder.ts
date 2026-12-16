import { processLockHolderSchema } from "#/lock/process-lock-holder-schema"
import type { ProcessLockHolder } from "#/lock/types"

/** 鍵のファイルから持ち主の情報を読む。ファイルが無い・書きかけ・形が違うときは null */
export async function readProcessLockHolder(path: string): Promise<ProcessLockHolder | null> {
  const text = await Bun.file(path)
    .text()
    .catch(() => null)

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
