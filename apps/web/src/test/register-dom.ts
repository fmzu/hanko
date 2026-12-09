import { GlobalRegistrator } from "@happy-dom/global-registrator"

// 画面のテストの前に読む（apps/web/bunfig.toml の preload）。にせのブラウザ（happy-dom）を置く。
// React Query などは読みこんだ時点で window があるかを見るので、どのファイルよりも先に置く必要がある。
// ほかのパッケージのテストに document や fetch のにせものを持ちこまないよう、画面のテストは別に流す（ルートの test）。
GlobalRegistrator.register({ url: "http://127.0.0.1:7420/" })
