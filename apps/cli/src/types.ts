import type { WebFiles } from "@hanko/api/types"
import type { MergeProblem } from "@hanko/core/merge/types"
import type { Pr } from "@hanko/core/pr/types"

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
 * 人が使っている端末。write は端末へそのまま書き、ask は質問を出して1行の答えを読む（入力が終わっていれば null）。
 * 標準入力と標準出力の両方が端末のときだけ作られる（テストで人の答えを差しこめるように、入口から渡す）。
 */
export type Terminal = {
  write: (text: string) => void
  ask: (question: string) => string | null
}

/**
 * 1つのコマンドが受け取るもの。readStdin は `--body-file -` のときだけ呼ぶ。
 * writeLog は、終わらないコマンド（serve）が途中の様子を出すため（標準エラーへ）。
 * terminal は、人が端末で打っているときだけ入る（AI が端末なしで流しているときは null）。
 */
export type CliInput = {
  cwd: string
  positionals: ReadonlyArray<string>
  options: CliOptions
  readStdin: () => Promise<string>
  writeLog: (line: string) => void
  terminal: Terminal | null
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

/** マージの候補の PR。shortId は画面に出す短い ID、problems は今マージできない理由（空ならマージできる） */
export type MergeCandidate = {
  pr: Pr
  shortId: string
  problems: ReadonlyArray<MergeProblem>
}
