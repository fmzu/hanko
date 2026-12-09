import type { EventDraft, HankoEvent } from "#/event/types"
import { getRef } from "#/store/get-ref"
import { buildEventCommit } from "#/store/build-event-commit"
import { advanceRef } from "#/store/advance-ref"

type Props = {
  cwd: string
  ref: string
  draft: EventDraft
}

/**
 * 出来事を1回だけ追記してみる。成功なら書いた出来事、
 * 読んだあとに他の書き込みで ref が動いていたら null（呼ぶ側でやり直す）、それ以外の失敗は Error を返す。
 */
export async function tryAppendEvent(props: Props): Promise<HankoEvent | null | Error> {
  const parent = await getRef(props)

  if (parent instanceof Error) {
    return parent
  }

  const built = await buildEventCommit({ cwd: props.cwd, parent, draft: props.draft })

  if (built instanceof Error) {
    return built
  }

  const advanced = await advanceRef({
    cwd: props.cwd,
    ref: props.ref,
    commit: built.commit,
    parent,
  })

  if (advanced instanceof Error) {
    return advanced
  }

  return advanced ? built.event : null
}
