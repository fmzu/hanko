import type { GitOutput } from "#/git/types"

type Props = {
  cwd: string
  args: ReadonlyArray<string>
  input: string | null
}

/**
 * git コマンドを、シェルを通さずに引数の配列で呼ぶ。
 * git が失敗しても終了コードと出力をそのまま返す。git を起動できないときは例外になる（runGit が受け止める）。
 * 認証の入力待ちで止まらないように、端末からの入力は切る。extraEnv で環境変数を足せる（一時の index を使うときなど）。
 */
export async function spawnGitWithEnv(
  props: Props,
  extraEnv: Readonly<Record<string, string>>,
): Promise<GitOutput> {
  const child = Bun.spawn(["git", ...props.args], {
    cwd: props.cwd,
    stdin: props.input === null ? "ignore" : new Blob([props.input]),
    stdout: "pipe",
    stderr: "pipe",
    env: { ...process.env, ...extraEnv, GIT_TERMINAL_PROMPT: "0", LC_ALL: "C" },
  })

  // 片方のパイプが詰まって止まらないように、標準出力と標準エラーを同時に読む
  const outputs = await Promise.all([
    new Response(child.stdout).text(),
    new Response(child.stderr).text(),
    child.exited,
  ])

  return { stdout: outputs[0], stderr: outputs[1], exitCode: outputs[2] }
}
