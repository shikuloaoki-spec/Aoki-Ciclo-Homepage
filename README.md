# AOKI CICLO OFFICIAL WEBSITE — SAPPHIRE DIGITAL ESTATE (Spec v1.0 / 実装版)

静的サイト（HTML/CSS/JS、GitHub Pages対応）。ビルド不要。

## 構成
- `index.html` ほか各ページ / `secret/`（隠し）/ `css/` / `js/` / `data/`（JSON）/ `assets/` / `legacy/`（旧サイトのバックアップ）
- データは `data/*.json` を編集するだけで更新できます。

## 更新方法
- **立ち絵**：`data/site.json` の `hero.image` に `assets/img/character.png` などを設定（空欄の間はシルエット）。
- **ギャラリー**：`data/gallery.json` に追記。`permission` が `self` / `granted` の作品だけ公開されます（`placeholder` は仮置き。実作品に差し替え後に削除）。
- **クリエイター**：`data/creators.json` に `permission:"granted"` で登録（本人許可後のみ）。
- **プロジェクト／活動履歴／コンテンツ**：`projects.json` / `archive.json` / `contents.json`。
- **キャラクター設定**（執事長・カポ・ディ・カピ等）：`data/site.json` の `profile.lore`。資料待ちのため仮文言です。

## オープニング演出（26カーソル・約30秒）
- トップページ訪問ごとに再生。`prefers-reduced-motion`、フッターの「オープニング演出」切替、`?intro=off` で無効化。Escで中断。
- 演出の文章・項目は実ページと同じデータ（`buildBlocks`）から生成。
- 実際のCMSへの接続は行っていません（見た目のみの編集画面）。

## 隠しコンテンツ
- 解放：キーボードで `sapphire` と入力 ／ ↑↑↓↓←→←→ ／ フッターの「碧」を7回連続タップ。
- `secret/`：SECRET ROOM → Sapphire Vault（3問）／ CICLO TERMINAL。
- ※演出であり、セキュリティ機能ではありません。

## 既知の制限
- Lighthouse等の数値は未計測。GitHub Pages上での確認も未実施。
- Webフォントは Google Fonts（読み込めない場合はフォールバック）。
- `404.html` のリンクはリポジトリ配下公開の場合 `index.html` への調整が必要な場合があります。

## 改訂履歴
- **再生成（UIスキル適用）**：色をセマンティックトークン化／論理プロパティへ移行／ライトボックスを `<dialog>` 化（フォーカス復帰）／タップ領域44px／固定ヘッダー用 `scroll-padding`／見出し・行長・字間の調整／ボタン文言を動詞始まりに／操作リンク付き通知は閉じるまで表示。
- 演出のスキップボタンは仕様書どおり既定で非表示。WCAG 2.2.2（5秒超の自動再生に停止手段）への対応が必要な場合は `data/site.json` の `intro.showSkip` を `true` に。
