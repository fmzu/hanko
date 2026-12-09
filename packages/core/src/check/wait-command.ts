import type { Subprocess } from "bun"
import { signalProcessGroup } from "#/check/signal-process-group"
import { startDeadline } from "#/check/start-deadline"

/** 時間切れで TERM を送ってから、KILL に上げるまで待つ長さ */
const killGraceMs = 5000

type Waited = {
  exitCode: number | null
  timedOut: boolean
}

/**
 * 起動したコマンドの終わりを待つ。時間切れなら止める。終わったら、裏に残った子もグループごと止める
 * （worktree を消したあとに動き続けたり、次の確認と同時に走ったりしないように）。
 * 待っているあいだに serve が終了しても（Ctrl+C）、グループを止めてから終わる。
 */
export async function waitCommand(child: Subprocess, timeoutMs: number): Promise<Waited> {
  const deadline = startDeadline({ child, timeoutMs, killGraceMs })
  const onExit = () => signalProcessGroup(child, "SIGKILL")

  process.on("exit", onExit)

  const exitCode = await child.exited

  deadline.cancel()
  process.off("exit", onExit)
  signalProcessGroup(child, "SIGKILL")

  if (deadline.state.reached || child.signalCode !== null) {
    return { exitCode: null, timedOut: deadline.state.reached }
  }

  return { exitCode, timedOut: false }
}
