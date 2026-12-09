import { pushHanko } from "#/sync/push-hanko"

type Props = {
  cwd: string
  remote: string
}

/**
 * hanko の記録を指定した置き場へ送る。送れなくても書いた記録は手元に残るので失敗にはせず、
 * 送れなかった理由を返す（送れたら null）。
 */
export async function sendRecords(props: Props): Promise<string | null> {
  const pushed = await pushHanko(props)

  if (pushed instanceof Error) {
    return pushed.message
  }

  if (pushed.rejectedRefs.length > 0) {
    return `置き場に断られた: ${pushed.rejectedRefs.map((entry) => `${entry.ref} ${entry.reason}`).join(", ")}`
  }

  return null
}
