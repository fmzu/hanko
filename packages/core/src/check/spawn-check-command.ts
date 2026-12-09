type Props = {
  cwd: string
  command: ReadonlyArray<string>
  env: Record<string, string>
}

/**
 * 確認のコマンドを、シェルを通さずに起動する。標準出力と標準エラーは log（開いたファイル）へ書く。
 * 自分のプロセスグループで動かし、時間切れや終了のときに孫までまとめて止められるようにする。
 */
export function spawnCheckCommand(props: Props, log: number): Bun.Subprocess {
  return Bun.spawn(Array.from(props.command), {
    cwd: props.cwd,
    stdin: "ignore",
    stdout: log,
    stderr: log,
    env: { ...process.env, ...props.env },
    detached: true,
  })
}
