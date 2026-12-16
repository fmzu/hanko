import type { z } from "zod"
import type { processLockHolderSchema } from "#/lock/process-lock-holder-schema"

/** リポジトリごとの順番待ち。リポジトリの作業フォルダ → そのリポジトリで最後に並んだ処理 */
export type RepoLocks = Map<string, Promise<unknown>>

/** 鍵のファイルに書く、持っているプロセスの情報 */
export type ProcessLockHolder = z.infer<typeof processLockHolderSchema>

/** 鍵を持つ理由。マージか、serve の見回り */
export type ProcessLockPurpose = ProcessLockHolder["purpose"]
