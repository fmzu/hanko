/** 入れ先と PR の head を合わせてみた結果。合わせられれば合わせた木、衝突すれば衝突したファイル */
export type MergeTrial =
  | { conflict: false; tree: string }
  | { conflict: true; files: ReadonlyArray<string> }

/**
 * PR をまだマージできない理由の種類。画面はこれで短い札を選ぶ。
 * waiting は見回りや確認を待てば変わる、failed は確認に落ちた、conflict は入れ先と衝突、
 * contained はもう入れ先に入っている、closed は開いていない、unknown は確かめる途中で失敗した
 */
export type MergeProblemKind =
  | "waiting"
  | "failed"
  | "conflict"
  | "contained"
  | "closed"
  | "unknown"

/** まだマージできない理由。message は人が読む詳しい文 */
export type MergeProblem = {
  kind: MergeProblemKind
  message: string
}

/** PR を今承認できるか。problems が空なら承認できる。headSha・targetSha は判定に使った置き場の先頭 */
export type Approval = {
  prId: string
  headSha: string | null
  targetSha: string | null
  problems: ReadonlyArray<MergeProblem>
}

/**
 * まとめてマージの1件分の結果。merged は入った、stopped はここで止めた、skipped は前で止まったので試していない。
 * warning は、入ったがマージ済みの記録や Issue を閉じるのに失敗したとき（serve の見回りがやり直す）。
 */
export type MergeOutcome = {
  prId: string
  status: "merged" | "stopped" | "skipped"
  mergeSha: string | null
  reason: string | null
  warning: string | null
}

/** 入った PR のマージのコミットと、記録で困ったこと（無ければ null） */
export type MergedPr = {
  mergeSha: string
  warning: string | null
}

/** まとめてマージの結果。warnings は記録を置き場へ送れなかったときなど、PR ごとでない注意 */
export type MergeReport = {
  outcomes: ReadonlyArray<MergeOutcome>
  warnings: ReadonlyArray<string>
}

/** 入れ先へ送った結果。moved は、置き場の入れ先が判定に使った先頭から動いていて弾かれた（受け取ってやり直せる） */
export type PushedTarget = "pushed" | "moved"
