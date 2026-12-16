import { z } from "zod"

/** 鍵のファイルに書く、持っているプロセスの情報。purpose は鍵を持つ理由（マージか、serve の見回り） */
export const processLockHolderSchema = z.object({
  pid: z.number().int(),
  hostname: z.string(),
  purpose: z.enum(["merge", "patrol"]),
  startedAt: z.string(),
})
