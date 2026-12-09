import type { WebFiles } from "@hanko/api/types"

/** コマンドの後ろに付けられる指定。付いていないものは null か false */
export type CliOptions = {
  json: boolean
  title: string | null
  body: string | null
  bodyFile: string | null
  all: boolean
  remote: string | null
  source: string | null
  target: string | null
  issue: string | null
  verdict: string | null
  interval: string | null
  port: string | null
  once: boolean
  help: boolean
  version: boolean
}

/**
 * 1つのコマンドが受け取るもの。readStdin は `--body-file -` のときだけ呼ぶ。
 * writeLog は、終わらないコマンド（serve）が途中の様子を出すため（標準エラーへ）。
 */
export type CliInput = {
  cwd: string
  positionals: ReadonlyArray<string>
  options: CliOptions
  readStdin: () => Promise<string>
  writeLog: (line: string) => void
  /** serve が配る画面のファイルを読む（ソースからなら組み立てたフォルダ、実行ファイルなら中に埋め込んだもの） */
  loadWebFiles: () => Promise<WebFiles>
}

/** コマンドの結果。画面へ書くのと終了は main がまとめてやる（テストで中身を見られるように） */
export type CliResult = {
  exitCode: number
  stdout: string
  stderr: string
}

export type Command = (input: CliInput) => Promise<CliResult>

/** 成功したときに見せるもの。data は `--json` のとき、text は人が読むときに出す */
export type CommandView = {
  data: Record<string, unknown>
  text: string
  warnings: ReadonlyArray<string>
}

/** ID で当てる相手の種類。ref の置き場所（`refs/hanko/<種類>/`）の名前と同じ */
export type EntityFolder = "issues" | "prs"
