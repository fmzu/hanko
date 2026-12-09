import type { EventDraft, HankoEvent } from "#/event/types"
import { tryAppendEvent } from "#/store/try-append-event"

type Props = {
  cwd: string
  ref: string
  draft: EventDraft
}

const maxAttempts = 8

/**
 * ref に出来事を1つ追記する。
 * 同じ ref に同時に書かれて先を越されたら、少し待って読み直し、順番を付け直して決まった回数までやり直す。
 * 待ち時間にゆらぎを入れるのは、同時に書いた人どうしが同じ間隔でぶつかり続けないため。
 */
export async function appendEvent(props: Props): Promise<HankoEvent | Error> {
  for (const attempt of Array.from({ length: maxAttempts }, (_, index) => index)) {
    const appended = await tryAppendEvent(props)

    if (appended !== null) {
      return appended
    }

    await Bun.sleep(Math.random() * 20 * (attempt + 1))
  }

  return new Error(`${props.ref} への書き込みが ${maxAttempts} 回続けて他の書き込みとぶつかった`)
}
