import { ProcessLockBusyError } from "#/lock/process-lock-busy-error"
import { takeProcessLock } from "#/lock/take-process-lock"
import type { ProcessLockHolder, ProcessLockPurpose } from "#/lock/types"

type Props = {
  path: string
  purpose: ProcessLockPurpose
  wait: boolean
  onWait: (holder: ProcessLockHolder | null, path: string) => void
  /** 待っていることを、もう知らせたか */
  notified: boolean
}

/** 鍵が取れるまで1秒おきに取り直す（wait が false なら1回で諦める）。取れたら true */
export async function waitProcessLock(props: Props): Promise<true | Error> {
  const taken = await takeProcessLock(props)

  if (!(taken instanceof ProcessLockBusyError) || !props.wait) {
    return taken
  }

  if (!props.notified) {
    props.onWait(taken.holder, props.path)
  }

  await Bun.sleep(1000)

  return waitProcessLock({ ...props, notified: true })
}
