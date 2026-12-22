# Sound Lab. 公式サイト

静岡文化芸術大学（SUAC）非公認作曲サークル **Sound Lab.** の静的Webサイトです（GitHub Pages 配信）。

- **公開URL**: https://sound-lab-suac.github.io/Soundlab_webpage/
- **公式SNS**:
  - X: https://x.com/suac_sound_lab?s=11
  - Instagram: https://www.instagram.com/suac_sound_lab/
  - YouTube: https://www.youtube.com/@SoundLabSUAC
  - ニコニコ動画: https://www.nicovideo.jp/user/146138713

## ディレクトリ構成

```text
docs/
├── index.html          # トップページ（Home / About / Works / Events / FAQ / Contact）
├── works.html          # 全ての作品ページ（左サイドバー楽曲リスト＋YouTube再生ステージ）
├── css/
│   └── style.css       # 白×青テーマの共通スタイルシート
├── js/
│   ├── common.js       # 共通UI（ヘッダー・ドロワー）＆ tracks.json 読み込み／YouTubeヘルパー
│   ├── main.js         # トップページ用（波形・events.json・Works抜粋・FAQ・フォーム）
│   └── works.js        # 全ての作品ページ用（YouTube IFrame API・シークバー・絞り込み）
├── data/
│   ├── events.json     # イベント予定データ
│   └── tracks.json     # 制作楽曲・MVデータ
└── assets/
    ├── soundlab-logo.webp
    └── soundlab-logo.png
```

## データの更新方法

### イベント予定（`docs/data/events.json`）
配列にイベントを追加・編集するだけでトップページに反映されます。

- `category`: `"production"`（制作・発表）/ `"regular"`（定例会）/ `"welcome"`（新歓・体験）
- `tagStyle`: `"purple"` / `"cyan"` / `"orange"`
- `statusType`: `"recruiting"` / `"planned"` / `"open"`

### 制作楽曲・MV（`docs/data/tracks.json`）
配列に楽曲を追加・編集すると、トップページ（先頭3曲）と `works.html`（全曲）の両方に反映されます。

- `youtubeId`: YouTube の11桁動画IDまたは動画URL（`https://youtu.be/...` 等）を入れると自動で埋め込み再生に切り替わります
- `cover`: ジャケット画像のパス（空欄時は `c` → `c2` グラデーションまたは YouTube サムネイルを表示）
- `genreCategory`: `"vocaloid"` / `"rock"` / `"pops"`（`works.html` のジャンルフィルター用）
- `credits`: `{ "sound": "作曲者", "visual": "イラスト", "motion": "MV" }`

## ローカルプレビュー

JSON の `fetch` を有効にするため、ローカルサーバー経由で開いてください。

```bash
python3 -m http.server 8765 --directory docs
```

ブラウザで `http://localhost:8765` を開きます。
