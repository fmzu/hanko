# AGENTS.md

## このリポジトリ

hanko — GitHub のような置き場のサービスが無い git でも、Issue・PR・レビューを回せるツール。AI が CLI で Issue と PR を扱い、人はブラウザの画面でまとめて承認・マージする。

- **何を作るかは設計書が正**: `docs/superpowers/specs/2026-11-30-hanko-design.md`。作る順番は `docs/superpowers/plans/2026-11-30-hanko-plan.md`。作業前に読む
- 設計書と違うことをしたくなったら、実装より先に設計書を直して承認を取る

## 変えてはいけない決めごと（理由は設計書）

- データは git の中だけ（Issue・PR ごとに `refs/hanko/...` の ref を1本、出来事を1つずつコミットで追記）。DB・別のデータファイルを使わない
- 受け取るときに手元の ref を上書きしない（未送信の記録が消える）
- 確認（テスト・AI レビュー）の結果は、自分の PC の `serve` が流したものだけ信じる。CLI から確認の結果を書けるようにしない
- 確認の設定は入れ先のブランチのものを使う。PR の側の設定を使わない
- 特定の AI・特定の置き場でしか動かない作りにしない
- git はライブラリを使わず `git` コマンドを呼ぶ。シェルを通さず引数の配列で渡す
- ブランチの名前は `refs/heads/<名前>` か `refs/remotes/<remote>/<名前>` の形で git に渡す（短く書くと同じ名前のタグなどに読みかわる）。置き場から来た名前は `isBranchName` で確かめる

## 構成

- bun workspaces のモノレポ。`packages/core`（出来事・同期・確認・マージ。CLI と画面の両方が使う）。`apps/cli`（hanko コマンド。core は `@hanko/core/<フォルダ>/<関数>` で読む）。画面は計画の段階に合わせて `apps/` に足す
- テストは本物の git リポジトリを一時フォルダに作って確かめる（`packages/core/src/test/make-temp-repo.ts`）。git をにせものにしない

## コードの書き方（inta の規約）

inta プラグイン（配布元 `interactive-inc/agent-plugins`）の `inta:dev` の規約に従う。作業前に「TypeScript の preferences」と「構造とテスト容易性」を読む。このファイルの決めごとが規約と違うときは、こちらを優先する。

おもな決まり: 1ファイル1関数、ロジックの関数は20行以内、引数は3個まで（4個以上は `props: Props`）、型は `type` だけ、`any` と `as` での変換をしない、変数は `const` だけ、分割代入をしない、`switch` を使わない、値が無いことは `null`、予想できる失敗は `T | Error` を返す、関数の説明は JSDoc。

このリポジトリでの例外:

- 文書は `docs/` に置く（引き継いだ設計書の置き場所のまま）
- import は apps では `@/`、packages では `#/`（package.json の imports。読み込む側の設定に左右されないため）
- 基盤は Void ではなく Bun + Hono + React（Vite）。理由は `docs/decisions/001-backend-hono.md` と `002-frontend-react.md`

## 作業ルール

- 日本語で応答する。コードのコメントも日本語
- 新しい関数・変えた関数にはユニットテストを書く（同じ場所に `*.test.ts`、`bun test`）
- push 前に `bun run fmt` → `bun run typecheck` → `bun run test`（テストは本物の git を何度も呼び、Windows では遅いので、1件の時間切れを 30 秒にしてある）
- このリポジトリのドキュメントに、作者やエージェントの個人名を書かない
- 秘密情報をコミットしない
