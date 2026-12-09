/** リポジトリごとの順番待ち。リポジトリの作業フォルダ → そのリポジトリで最後に並んだ処理 */
export type RepoLocks = Map<string, Promise<unknown>>
