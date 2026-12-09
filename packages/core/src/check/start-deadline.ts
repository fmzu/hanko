import type { Subprocess } from "bun"
import { signalProcessGroup } from "#/check/signal-process-group"

type Props = {
  child: Subprocess
  timeoutMs: number
  killGraceMs: number
}

type Deadline = {
  /** 時間切れで止めたか（Windows では止めてもシグナルが残らないので、自分で覚える） */
  state: { reached: boolean }
  cancel: () => void
}

/**
 * 時間切れの見張りを始める。時間が来たらグループに SIGTERM を送り、
 * killGraceMs たっても終わらなければ SIGKILL を送る（TERM を無視するコマンドで serve が止まらないように）。
 */
export function startDeadline(props: Props): Deadline {
  const state = { reached: false }
  const term = setTimeout(() => {
    state.reached = true
    signalProcessGroup(props.child, "SIGTERM")
  }, props.timeoutMs)
  const kill = setTimeout(
    () => signalProcessGroup(props.child, "SIGKILL"),
    props.timeoutMs + props.killGraceMs,
  )

  return {
    state,
    cancel: () => {
      clearTimeout(term)
      clearTimeout(kill)
    },
  }
}
