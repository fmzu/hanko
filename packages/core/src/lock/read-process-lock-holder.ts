import { z } from "zod"
import type { ProcessLockHolder } from "#/lock/types"

const holderSchema = z.object({
  pid: z.number().int(),
  hostname: z.string(),
  purpose: z.enum(["merge", "patrol"]),
  startedAt: z.string(),
})

/** 鍵のファイルから持ち主の情報を読む。ファイルが無い・書きかけ・形が違うときは null */
export async function readProcessLockHolder(path: string): Promise<ProcessLockHolder | null> {
  const text = await Bun.file(path)
    .text()
    .catch(() => null)

  if (text === null) {
    return null
  }

  try {
    const parsed = holderSchema.safeParse(JSON.parse(text))

    return parsed.success ? parsed.data : null
  } catch {
    return null
  }
}
