import { getSyncRemote } from "#/sync/get-sync-remote"
import { sendRecords } from "#/sync/send-records"

/**
 * 書いたあとすぐに、同期先の置き場へ送る（sendRecords）。送れなくても失敗にはせず、
 * 送れなかった理由を返す（送れたら null）。次に書いたときや serve が、まとめて送り直す。
 */
export async function sendAfterWrite(cwd: string): Promise<string | null> {
  return sendRecords({ cwd, remote: await getSyncRemote(cwd) })
}
