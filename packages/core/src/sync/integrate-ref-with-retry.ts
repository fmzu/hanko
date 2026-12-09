import { integrateRef } from "#/sync/integrate-ref"

type Props = {
  cwd: string
  localRef: string
  remote: string
}

const maxAttempts = 5

/**
 * integrateRef を、手元の ref が他の書き込みで動いていたら決まった回数までやり直す。
 * 同時に書いている相手と同じ間隔でぶつかり続けないよう、ゆらぎのある短い待ちを入れる。
 */
export async function integrateRefWithRetry(props: Props): Promise<true | Error> {
  for (const attempt of Array.from({ length: maxAttempts }, (_, index) => index)) {
    const integrated = await integrateRef(props)

    if (integrated !== false) {
      return integrated
    }

    await Bun.sleep(Math.random() * 20 * (attempt + 1))
  }

  return new Error(`${props.localRef} の取り込みが ${maxAttempts} 回続けて他の書き込みとぶつかった`)
}
