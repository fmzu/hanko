/** `hanko --help` と、コマンドを打たなかったときに出す使い方 */
export const usageText = `使い方: hanko <コマンド> [指定]

  init [--remote <名前>]                         このリポジトリで hanko を使えるようにする
  issue create --title <題> [--body <本文> | --body-file <ファイル|->]
  issue list [--all]                             開いている Issue（--all で閉じたものも）
  issue show <ID>
  issue comment <ID> (--body <本文> | --body-file <ファイル|->)
  issue close <ID>
  pr create --title <題> [--body <本文> | --body-file <ファイル|->]
            [--source <元のブランチ>] [--target <入れ先>] [--issue <Issue の ID>]
                                                 元のブランチを置き場へ送ってから PR を出す
                                                 （元は今いるブランチ、入れ先は置き場の既定のブランチが既定）
                                                 入れるものが無ければ出さない。同じ元 → 入れ先の PR が開いていれば注意
  pr list [--all]                                開いている PR（--all で閉じた・マージ済みも）
  pr show <ID>
  pr comment <ID> (--body <本文> | --body-file <ファイル|->)
  pr close <ID>                                  マージせずにやめる
  review add <PR の ID> --verdict <approve|request_changes|comment> [--body <本文> | --body-file <ファイル|->]
                                                 判定は画面に出すだけで、承認の条件には数えない
  task start --title <題> [--body <本文> | --body-file <ファイル|->] [--target <入れ先>]
                                                 Issue を立て、入れ先の今の先頭からブランチ task/<Issue の短い ID> と
                                                 worktree（<リポジトリ>.worktrees/<Issue の短い ID>）を作り、その場所を出す
  task submit [--title <題>] [--body <本文> | --body-file <ファイル|->]
                                                 worktree の中で打つ。コミットしていない変更があれば出さない
                                                 開いている PR が無ければ PR を出し（題の既定は Issue の題）、あれば送るだけ
                                                 マージ済みの PR の worktree は、serve と次の task start が消す
  merge [<PR の ID>...]                          人が端末で打ったときだけ、PR をマージする（端末でなければ断る）
                                                 ID が無ければ、今マージできる PR を一覧で出して番号で選ばせる
                                                 入れる前に PR と確認の結果を出し、y と答えたときだけ入れる（確かめを飛ばす指定は無い）
                                                 見回りやほかのマージが終わるまで、待ってから入れる
  serve [--interval <秒>] [--port <番号>] [--once]
                                                 登録した全部のリポジトリを見回り、PR の head に確認（.hanko/checks.json）を流す
                                                 外でマージされた PR はマージ済みにして、紐づく Issue を閉じる
                                                 今のリポジトリを登録し、API を 127.0.0.1:<番号>（既定 7420）で待ち受ける
                                                 --once は今のリポジトリを1回だけ見回る（待ち受けない）

  --json     結果を JSON で出す
  --version  どのコミットから作った hanko かを出す
  ID は頭の4文字以上でよい（ほかの ID と区別できる長さまで）
  本文が - で始まるときや長いときは --body-file - で標準入力から渡す（または --body=<本文>）
`
