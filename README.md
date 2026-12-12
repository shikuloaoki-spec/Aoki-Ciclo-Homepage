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
- **終盤の演出／ファッションデザイン**：公開はマネージャー2人のみ（押す前にためらう）、他は「お疲れさまでした」と退室。誌面調（巨大ワードマーク・アーチ型ポートレート枠・流れる文字帯・章番号・非対称ギャラリー・粒子感・ワインレッドの差し色）。
- **演出の改修**：カーソルをベジェ曲線＋加減速＋Fittsの法則で動かし、行き過ぎ・ためらい・クリック波紋・手ぶれ・待機中の挙動（その場で動く／文章を目で追う）・吹き出し・打ち間違いと修正を追加。編集画面は利用者がスクロール可能（ホイール／タッチ／キー、サイドバー上のホイールも転送）。手動操作後4.5秒は自動スクロールを停止し、カーソルは内容に追従。公開直前に全文を確定し、完成ページとの一致を保証。
- **無駄な動き／立体感**：待機中の行動を17種に拡張（円を描く・貧乏ゆすり・文章を目で追って戻る・ダブルクリック・連打・クリックを外して「あれ？」・考え込む・離席・他人のカーソルを見に行く・ぶつかって謝る・途中で気が変わる・状態バーを見る・ビクッとする 等）。クリックはときどき外す。入力中は手が震える。立体感は、面の浮き（白い縁取り＋上辺ハイライト＋重ねた影）、編集画面の奥行き（パース・ブロックの浮き上がり・カーソルの浮遊影）、ヒーローの視差（マウス追従・床グリッド・光）で表現。`prefers-reduced-motion` では視差・演出とも無効。

## データの参照関係（`data/site.json` が基準です）
`site.json` を書き換えると、次の場所が自動で追従します。**他のファイルに同じ内容を重ねて書かないでください。**

| site.json の項目 | 反映される場所 |
|---|---|
| `hero`（title / sub / text / image） | トップのヒーロー、オープニング演出の入力内容 |
| `profile.nameEn` / `nameJa` | ヘッダーのロゴ、流れる文字帯、縦書きラベル、フッター、ページタイトル |
| `profile`（tagline / summary / bio / facts / fanName / hashtags / activities / schedule / lore） | ABOUT、トップの About、CICLO TERMINAL の PROFILE |
| `sns` | ヒーローのボタン、トップのSNS、ABOUT、CONTENTS の案内 |
| `mail` / `address` | CONTACT |
| `credits` | ABOUT の Credits（URL欄に「同上」と書くと、同じ名前の人のURL（なければ直前のURL）を使用） |
| `guidelines` | ABOUT の Guidelines |

`gallery.json` の `authorUrl` は作品ごとの値です。自作品の作者リンクを変えるときは、そちらも更新してください。
Sapphire Vault の最終問題のヒントは、ABOUT ページ冒頭の挨拶（`profile.greeting`）を指しています。挨拶を変える場合は `js/vault.js` の正解も合わせて変更してください。
