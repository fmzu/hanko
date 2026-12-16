import type { WebFiles } from "@hanko/api/types"
import { makeTerminal } from "@/make-terminal"
import { runCli } from "@/run-cli"

type Props = {
  /** 画面のファイルの読み方。ソースから動かすときと実行ファイルとで違うので、呼ぶ側が渡す */
  loadWebFiles: () => Promise<WebFiles>
  /** 実行ファイルを作ったときのコミット。ソースから動かしているときは null */
  version: string | null
}

/** hanko コマンドの入口。引数・標準入出力をつないで動かし、結果を書いて終了コードを決める */
export async function runMain(props: Props): Promise<void> {
  const cliResult = await runCli({
    argv: process.argv.slice(2),
    cwd: process.cwd(),
    readStdin: () => Bun.stdin.text(),
    writeLog: (line: string) => process.stderr.write(`${line}\n`),
    loadWebFiles: props.loadWebFiles,
    terminal: makeTerminal(),
    version: props.version,
  })

  process.stdout.write(cliResult.stdout)
  process.stderr.write(cliResult.stderr)
  process.exitCode = cliResult.exitCode
}
