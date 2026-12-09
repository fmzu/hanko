/**
 * Ctrl+C（SIGINT）や SIGTERM で止められたら、終了の処理を通してから終わるようにする。
 * 確認のコマンドは自分のプロセスグループで動くので、シグナルの既定の動きのまま終わると、
 * 終了の処理（グループごと止める）が走らずにコマンドが残るため。serve のどの動き方でも使う。
 */
export function exitOnSignals(): void {
  process.once("SIGINT", () => process.exit(130))
  process.once("SIGTERM", () => process.exit(143))
}
