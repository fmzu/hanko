# forge なしで Issue・PR・レビューを git に保存する先行例（2026-11-30 調査）

PR 管理ツールの保存形式を決めるための調査。

| 名前                                                                               | 保存の仕方                                                                                                                                      | 状況                                                             |
| ---------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------- |
| [git-bug](https://github.com/git-bug/git-bug)                                      | 操作ログを commit の連なりにして `refs/<namespace>/<id>` に置く。並行編集は Lamport clock で順序づけ。`git bug push/pull`、ローカル Web UI あり | 活発（v0.12.0 2026-11）。Issue 専用で PR・レビューは見当たらない |
| [Gerrit NoteDb](https://gerrit-review.googlesource.com/Documentation/note-db.html) | `refs/changes/NN/NNNN/<版>` が各版、`.../meta` にレビュー。コメントは対象 commit の SHA に結びつける                                            | サーバー前提。レビューを SHA に結ぶ実例として参考                |
| [Radicle](https://radicle.dev/guides/protocol)                                     | `refs/cobs/...` に Issue・Patch を commit の DAG で置く（CRDT）                                                                                 | 活発。独自ネットワーク・署名前提                                 |
| [git-appraise](https://github.com/google/git-appraise)                             | `refs/notes/devtools/*` に JSON の notes                                                                                                        | 2023 年で止まっている                                            |
| [maitake](https://github.com/cygnusfear/maitake)                                   | `refs/notes/maitake` に PR                                                                                                                      | 小規模（裏取り未）                                               |

- 「forge なしで PR とレビューまで完結する、活発な定番」は見つからなかった → 作る意味がある
- 独自の ref は通常の clone/fetch では届かない。専用の refspec を設定する初期化が要る
- `git merge-tree --write-tree`（git 2.38 以上）で作業フォルダなしに衝突を判定できる見込み（bare での実機確認は未）
- SMB の共有フォルダ上の git は、ロックの解放遅れ・更新失敗の報告がある。ref の破損の確定報告は無し。同時書き込みは実機で試す

## 設計への含意（案）

- git-bug 型の追記だけの操作ログを、Issue・PR ごとに別の ref に置く（同時書き込みがぶつかりにくい）
- レビュー・確認の結果は対象の commit SHA に結びつけ、ブランチが動いたら古い扱いにする（Gerrit 型）
- 書き込みが拒否されたら、取り直して積み直して再送する作りを前提にする

---

2026-11-30

## 試作の結果（2026-11-30。`~/.workspace/pr-spike`、ローカルディスク・git 2.56）

- 衝突の判定：bare でも `git merge-tree --write-tree` で判定できた（終了コード 0＝きれい、1＝衝突）。1件ずつは衝突しない A・B が、A を入れた後の B では衝突（exit 1）と出た → まとめてマージは1件ずつ順に判定し直す
- 作業フォルダなしのマージ：`merge-tree` → `commit-tree` → `update-ref <新> <旧>` で作れた。旧の値が違えば拒否される（先に誰かが動かしたら弾ける）
- 合わせた状態でのテスト：一時 worktree（`git worktree add --detach`）に取り出して流し、消せた
- 専用の ref（`refs/pr/1`）：既定の fetch では届かない。refspec の追加が要る
- 2つの clone から同時に push：片方だけ通り、もう片方は「古い値」で拒否された（壊れない）。取り直して2つの履歴をマージ commit でつなぎ、再送できた
- **落とし穴**：`+refs/pr/*:refs/pr/*` で fetch すると、まだ送っていない手元の記録が上書きされて消えた。取り込み先は `refs/remotes/origin/pr/*` に分け、手元とつないでから送る
- 未確認：共有フォルダ（SMB）の上での同時 push
