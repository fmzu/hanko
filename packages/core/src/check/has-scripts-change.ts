import { getPackageScripts } from "#/check/get-package-scripts"

type Props = {
  cwd: string
  baseSha: string
  headSha: string
  changedFiles: ReadonlyArray<string>
}

/** 変わった package.json のどれかで、scripts が変わったか（確認のコマンドが呼ぶ中身を変えられるため） */
export async function hasScriptsChange(props: Props): Promise<boolean> {
  const packageFiles = props.changedFiles.filter(
    (path) => path === "package.json" || path.endsWith("/package.json"),
  )

  for (const path of packageFiles) {
    const before = await getPackageScripts({ cwd: props.cwd, commit: props.baseSha, path })
    const after = await getPackageScripts({ cwd: props.cwd, commit: props.headSha, path })

    if (before !== after) {
      return true
    }
  }

  return false
}
