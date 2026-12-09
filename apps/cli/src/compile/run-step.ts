type Props = {
  cwd: string
  command: ReadonlyArray<string>
}

/** 実行ファイルを作る手順の1つ（組み立て・コンパイル）を流す。出力はそのまま見せ、失敗したら Error */
export async function runStep(props: Props): Promise<null | Error> {
  const child = Bun.spawn([...props.command], {
    cwd: props.cwd,
    stdout: "inherit",
    stderr: "inherit",
  })
  const exitCode = await child.exited

  if (exitCode !== 0) {
    return new Error(`失敗した（${exitCode}）: ${props.command.join(" ")}`)
  }

  return null
}
