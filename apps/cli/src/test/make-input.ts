import type { CliInput, CliOptions, Terminal } from "@/types"

type Props = {
  cwd: string
  positionals: ReadonlyArray<string>
  options: Partial<CliOptions>
}

/** テスト用に、コマンドへ渡すものを作る。指定しなかった値は付いていない扱い。terminal を渡さなければ端末なし */
export function makeInput(props: Props, stdin = "", terminal: Terminal | null = null): CliInput {
  const options = {
    json: false,
    title: null,
    body: null,
    bodyFile: null,
    all: false,
    remote: null,
    source: null,
    target: null,
    issue: null,
    verdict: null,
    interval: null,
    port: null,
    once: false,
    help: false,
    version: false,
    ...props.options,
  }

  return {
    cwd: props.cwd,
    positionals: props.positionals,
    options,
    readStdin: async () => stdin,
    writeLog: () => {},
    loadWebFiles: async () => new Map(),
    terminal,
  }
}
