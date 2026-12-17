import type { CliOptions, Command } from "@/types"

/**
 * コマンド1つの決まり。options はそのコマンドが使う指定（`--json` と `--help` はどれでも使える）、
 * positionals は名前の後ろに置く言葉の数（null なら何個でもよい）。外れた指定は黙って捨てずに断る
 * （AI が `issue close <ID> --body 理由` と打って、理由が残ったと思いこまないように）。
 */
export type CommandSpec = {
  run: Command
  options: ReadonlyArray<keyof CliOptions>
  positionals: number | null
}
