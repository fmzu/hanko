# hanko

GitHub のような置き場のサービスが無い git（共有フォルダの bare リポジトリ、SSH だけのサーバーなど）でも、Issue・PR・レビューを回すためのツール。

- AI エージェントが CLI で Issue を立て、PR を出し、レビューを書き込む
- PR が出ると、登録したテストと AI レビューが手元で自動で流れる
- 人はブラウザの画面で、確認を通った PR をまとめてマージする

データはすべて git の中（`refs/hanko/...`）に入り、いつもの push・fetch で共有される。サーバーは要らない。

**作っている途中。** 設計は [docs/superpowers/specs/2026-11-30-hanko-design.md](docs/superpowers/specs/2026-11-30-hanko-design.md)、進め方は [docs/superpowers/plans/2026-11-30-hanko-plan.md](docs/superpowers/plans/2026-11-30-hanko-plan.md)。

## 入れ方

実行ファイル1つで動く（画面も中に入っている）。macOS（Apple シリコン）と Windows（x64）向けを作れる。

```sh
bun run compile                    # dist/hanko-darwin-arm64 と dist/hanko-windows-x64.exe を作る
bun run compile bun-linux-x64      # 行き先を選ぶ（bun-darwin-x64・bun-linux-arm64 も作れる）
```

できたファイルを `hanko`（Windows は `hanko.exe`）という名前で PATH の通った場所に置く。`hanko --version` で、どのコミットから作ったものかが出る。git 2.38 以上が要る。CI でも、各 OS の実行ファイルを作って実際に動かして確かめ、macOS と Windows のものは 7 日間 Actions の成果物として置いている。

- 署名していないので、macOS はブラウザで落としたものを `xattr -d com.apple.quarantine hanko` で開けるようにする。Actions の成果物は zip で実行の権限が外れるので、`chmod +x hanko` も要る
- Windows は初めて動かすときに SmartScreen の確認が出ることがある

## 使い方

実行ファイルなら `hanko …`、ソースから動かすなら `bun apps/cli/src/main.ts …`。

```sh
hanko init                       # 置き場（origin）と hanko の記録を受け渡せるようにする
hanko issue create --title "題" --body-file -   # 本文は標準入力から
hanko issue list [--all]
hanko issue show <ID>
hanko issue comment <ID> --body "本文"
hanko issue close <ID>
hanko pr create --title "題" [--issue <ID>]       # 今いるブランチを置き場へ送ってから PR を出す（入れるものが無ければ出さない。同じ元 → 入れ先の PR が開いていれば注意）
hanko task start --title "題" [--target <入れ先>]   # Issue を立て、入れ先の先頭からブランチと worktree（<リポジトリ>.worktrees/<短い ID>）を作って場所を出す
hanko task submit [--title "題"]       # worktree の中で打つ。コミット済みなら、開いている PR が無ければ PR を出し、あれば置き場へ送るだけ
hanko pr list [--all]                 # 開いている PR（--all で閉じた・マージ済みも）
hanko pr show <ID>
hanko pr comment <ID> --body "本文"
hanko pr close <ID>                    # マージせずにやめる
hanko review add <PR の ID> --verdict approve|request_changes|comment [--body "本文"]
hanko merge [<ID>...]                 # 人だけが端末で打てる。ID が無ければ、マージできる PR の一覧から番号で選ぶ。y と答えたときだけ入れる
hanko serve [--interval 秒] [--port 番号] [--once]   # 見回って、新しい head に確認を流す
```

- `--json` を付けると結果を JSON で出す（AI が読むとき用）
- ID は頭の4文字以上でよい。書いたらすぐ置き場へ送り、送れなければ手元に残して「未送信」と出す
- 置き場を origin 以外の名前で登録しているときは `init --remote <名前>` で覚えさせる（git config の `hanko.remote`）

## 自動の確認

`hanko serve` を自分の PC で動かしておくと、一定の間隔（既定 30 秒、`--interval` で 5〜3600 秒）で置き場を受け取り、PR の head が進んでいれば記録して、まだ確認していない head に確認を流す。`--once` は今のリポジトリを1回だけ見回って終わる。

`hanko serve` は、開いたリポジトリを利用者の設定フォルダの `hanko/repos.json` に登録し、登録した全部のリポジトリを順に見回る。画面のための API を `127.0.0.1` だけで待ち受ける（既定のポートは 7420、`--port` で変える）。ログインが無いので、Host が手元でない要求と、ほかのサイトからの書きこみ（まとめてマージ）は断る。同じリポジトリでは、まとめてマージ（画面も `hanko merge` も）と見回りを同時に走らせない（`.git/hanko/merge.lock` の鍵で、別のプロセスとも分ける。マージは鍵が空くまで待ち、見回りはその回を飛ばす）。

`hanko serve` を動かして `http://127.0.0.1:7420/` を開くと、マージ待ちの PR の一覧が出る。確認を通った PR にチェックを付けると、一覧の上から順にまとめてマージする（CLI の `hanko merge` からも同じ決まりでマージできるが、標準入力と標準出力が端末のときだけ動く）。PR の詳細からも、その1件をマージできる。PR を開くと、紐づく Issue・変わったファイル・差分・確認の結果とログ・レビューとコメントが見られる。差分は、lock ファイル（`bun.lock` など）・変わった行が多いファイル・入れ先の `.gitattributes` で `linguist-generated` を付けたファイルを最初はたたんで出す（`-linguist-generated` を付ければ、lock ファイルの名前でもたたまない。変わった行が多ければ、それでたたむ）。Issue は見るだけ。上の欄にフォルダのパスを入れると、見回るリポジトリを足せる。

何を流すかは、入れ先のブランチにある `.hanko/checks.json` で決める（PR の側の設定は使わない。PR が自分の確認を書きかえて通すのを防ぐため）。

```json
{
  "setup": [["bun", "install", "--frozen-lockfile"]],
  "checks": [
    { "name": "test", "kind": "test", "command": ["bun", "test"] },
    {
      "name": "ai-review",
      "kind": "review",
      "command": ["sh", "-c", "git show \"$HANKO_TARGET_SHA:.hanko/ai-review.sh\" | sh"],
      "timeoutSeconds": 900
    }
  ]
}
```

- コマンドはシェルを通さず、引数の配列で渡す。パイプなどを使いたいときは `["sh", "-c", "..."]` と自分で書く
- 終了コード 0 なら合格。それ以外・時間切れ（既定 1800 秒）・起動できないときは不合格。setup が落ちたら checks は流さない
- PR の head を出した一時 worktree の中で流す。コマンドには次の環境変数を渡す: `HANKO_PR_ID`・`HANKO_HEAD_SHA`・`HANKO_SOURCE_BRANCH`・`HANKO_TARGET_BRANCH`・`HANKO_TARGET_SHA`
- 結果とログは `.git/hanko/checks/<PR の ID>/<head の SHA>/` に置く。置き場とは同期しない（ほかの人の PC で流れた結果は信じない）
- `pr show` に、今の head の確認の結果とログの場所が出る
- 入れ先の `.hanko/` の中身が変わったら（確認を足した・直した・確認用のスクリプトを変えた）、流し直す。入れ先のほかのファイルが動いただけでは流し直さない。なので確認用のスクリプトは `.hanko/` に置く
- ツールの外で PR が入れ先にマージされていたら（元のブランチを消していても）、マージ済みにして紐づく Issue を閉じる。マージ済み・閉じた PR は見回らない
- PR が、もとからあるテストのファイルを書きかえた・消したとき、`.hanko/` を変えたとき、`package.json` の scripts を変えた（scripts のある package.json を足した）ときは「目印」が付く（確認をすり抜けられるところなので、人が見る）。テストを足しただけでは付かない

**気をつけること**: コマンドは PR の head の中身の上で流れる。設定そのものは入れ先から読むが、コマンドが worktree の中のファイル（`./scripts/…` やテストの設定）を呼ぶと、PR が書きかえた中身が動く。確認の仕組みに使うスクリプトは、入れ先から取り出して流す（下の例）。目印が見るのはテストらしいパス（`test/`・`tests/`・`__tests__/`・`e2e/`・`*.test.*`・`*.spec.*`）・`.hanko/`・`package.json` の scripts だけで、テストの設定ファイルや依存の差し替えなどは拾わない。また確認のコマンドは自分の権限で動くので、PR のコードがわざと悪さをする（結果のファイルを書きかえるなど）ことは防げない。知らない人の PR を流す仕組みではない。

AI レビューの例（上の設定の `ai-review`）。入れ先にある `.hanko/ai-review.sh` を、PR の側で書きかえられないように `git show "$HANKO_TARGET_SHA:…"` で入れ先から取り出して流している。

Claude Code を使う例を [examples/ai-review/claude.sh](examples/ai-review/claude.sh) に置いている。入れ先のブランチに `.hanko/ai-review.sh` として置けば、上の設定のまま動く（`hanko` と `claude` を PATH から呼べるとして）。

- PR の差分と中身を Claude に読ませ、意見を PR のレビューとして書きこむ。直すべき問題（P0・P1）があれば 1、無ければ 0、答えの形が違えば 2 で終わる
- 見るのは、バグ・安全性・入れ先の `AGENTS.md`/`CLAUDE.md` の決まり・差分の外（README・テスト・エラーの文）との食い違い・使われていない追加。書き方の好みは見ない
- 決まりは入れ先のものを渡す。Claude は空の一時フォルダで動かし、PR の中身は `--add-dir` で見せるので、PR の側の `.claude/` の設定や `CLAUDE.md` は読みこまれない
- Claude に渡す道具は読むもの（Read・Grep・Glob）だけ。書く道具とコマンドを動かす道具は渡さない
- それでも PR の中に AI をだます文を書くことはできる。AI の OK は「人が見る前のふるい」として使い、最後は人が画面で見る
- 別の AI の CLI を使うときは、`claude -p …` の所だけを書きかえる

## AI に使わせる

AI は放っておくと `gh` や置き場のサービスで PR を出そうとする。使うリポジトリの `AGENTS.md`（Claude Code なら `CLAUDE.md`）に、たとえば次のように書いておく。

```md
## Issue と PR

このリポジトリは hanko で Issue と PR を回す。`gh` や置き場のサービスの画面は使わない。

- 作業はブランチを切ってコミットする。入れ先のブランチ（main など）に直接コミット・push しない
- 結果を読むときは `--json` を付ける
- Issue を読む: `hanko issue list --json`、`hanko issue show <ID> --json`
- PR を出す: `hanko pr create --title "題" --body-file - --issue <ID>`（本文は標準入力から。ブランチを置き場へ送るのも hanko がやる）
- 出した後の確認の結果・レビュー・コメントは `hanko pr show <ID> --json` で読む
- 直すときは同じブランチにコミットして `git push origin <ブランチ>` で送る。PR を作り直さない（新しい head に確認が流れ直す）
- マージはしない（`hanko merge` も打たない。端末が無いと断られる）。人が画面か端末で見てマージする
```

## 安全について

確認（テストや AI レビュー）は、PR のブランチのコードを自分の PC で動かす。テストの中身は PR の側で書きかえられるので、PR を出した人（や AI）が書いたコードを、自分の PC の権限でそのまま動かすことになる。信頼できる相手の PR にだけ使う。知らない人から PR を受ける使い方は想定していない。

## 開発

git 2.38 以上と Bun が要る。

```sh
bun install
bun run test
bun run typecheck
bun run fmt
bun run build                      # 画面を apps/web/dist に組み上げる（ソースから serve するときに要る）
bun run compile                    # 実行ファイルを dist/ に作る
(cd apps/web && bun run dev)       # 画面を作りながら見る（API は 7420 の serve へ流す）
```

## ライセンス

[MIT](LICENSE)
