import type { Subprocess } from "bun"

/**
 * コマンドが起こしたプロセスまで、グループごとシグナルを送る（`sh -c` の中身やテストのワーカーを残さないため）。
 * グループに送れない（Windows、もう終わっている）ときは本人にだけ送る。終わっていれば何もしない。
 */
export function signalProcessGroup(child: Subprocess, signal: NodeJS.Signals): void {
  try {
    process.kill(-child.pid, signal)
  } catch {
    child.kill(signal)
  }
}
