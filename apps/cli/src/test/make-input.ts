import type { CliInput, CliOptions } from "@/types"

type Props = {
  cwd: string
  positionals: ReadonlyArray<string>
  options: Partial<CliOptions>
}

/** テスト用に、コマンドへ渡すものを作る。指定しなかった値は付いていない扱い */
export function makeInput(props: Props, stdin = ""): CliInput {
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
  }
}
