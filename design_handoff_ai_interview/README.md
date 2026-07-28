# ハンドオフ: AI模擬面接Webアプリ（面接リハーサル）

## 概要 / Overview
OpenAI Realtime API を利用した、音声リアルタイムの AI 模擬面接アプリの UI デザインです。
ユーザーは AI 面接官と 5 分間、音声で自然な会話形式の模擬面接を行い、終了後に文字起こしとフィードバックを確認します。
このバンドルは **API 接続・音声入出力を含まない、フロントエンドの見た目と画面遷移のデザイン参照** です。

対象画面: 開始画面 / 面接画面 / 終了確認ダイアログ / 評価生成中画面 / 結果画面 / エラー状態。

## このデザインファイルについて / About the Design Files
同梱の `面接リハーサル.dc.html` は **HTML で作られたデザイン参照（プロトタイプ）** です。そのまま本番コードにコピーするものではありません。
やることは、この HTML デザインを **対象コードベースの環境で作り直す** ことです。

- 元要件で指定された実装スタック: **Next.js / TypeScript / Tailwind CSS / shadcn/ui / Lucide Icons**
- API 接続は実装しない。マイク入力は実際に取得しなくてよい。**すべてモックデータで動作** させる。
- ボタン操作で各画面・各状態を確認できるようにする（下記「デモパネル」参照）。
- コンポーネントを適切に分割し、後から実際の Realtime API 処理を接続しやすい構造にする。
- デスクトップ／モバイル両対応、ライトモード基本。認証・DB・API ルートは作らない。

## 忠実度 / Fidelity
**High-fidelity (hifi)** です。色・タイポグラフィ・余白・状態遷移まで確定しています。UI はコードベースの既存ライブラリ（shadcn/ui 等）で **ピクセル忠実に再現** してください。ただし配色・書体は下記「デザイントークン」に従ってください（既定の shadcn テーマではなく Modernist トークンを使う）。

---

## デザインシステム（Modernist）
フラットで建築的、Archivo 一書体、赤 1 色アクセント、**角丸 0px**、太い 2px の罫線で構造を見せるスタイル。装飾・グラデーション・ガラス表現・影は使わない（影は極小のみ）。ラベルは基本フラッシュ左。

同梱の `styles.css` に全トークンが入っています。Tailwind では `tailwind.config` の `theme.extend` にこれらを写して使ってください。

### カラー
| 役割 | 値 |
| --- | --- |
| 背景 `--color-bg` | `#f3f2f2` |
| サーフェス `--color-surface` | `#eae9e9` |
| 文字 `--color-text` | `#201e1d` |
| アクセント `--color-accent` | `#ec3013` |
| 罫線 `--color-divider` | `rgba(32,30,29,0.40)`（= ink 40%） |

ニュートラル ramp: 100 `#f8f4f4` / 200 `#eae7e7` / 300 `#d7d3d3` / 400 `#bab6b6` / 500 `#9b9797` / 600 `#7d7979` / 700 `#605d5d` / 800 `#444141` / 900 `#2d2b2b`
アクセント ramp: 100 `#fff2ef` / 200 `#ffe0d9` / 300 `#ffc4b8` / 600 `#dd2b0f` / 700 `#ae1800` / 800 `#7c1405`

配色ルール: 面はほぼ「インク on 地」。赤は主要アクション・少しの強調・「AI が話している」表現だけに絞る。成功/肯定に緑は使わない（モノ配色。確認済みは accent の小さなチェック、注意・エラーは accent-100 の淡い面）。

### タイポグラフィ
- 書体: Archivo（見出し weight 800 / 本文 400）。`@import 'https://fonts.googleapis.com/css2?family=Archivo:wght@400;600;800&display=swap'`。日本語は system-ui フォールバック。
- サイズ: h1 42px / h2 32px / h3 25px / h4 20px、body 15px / line-height 1.55。見出しは letter-spacing -0.015em、line-height 1.12。
- 本文でレスポンシブに可変する箇所は `clamp()` を使用（下記各画面参照）。数字は `font-variant-numeric: tabular-nums`（タイマー・時間）。

### 余白・角丸・影
- スペーシング: 4 / 8 / 12 / 16 / 24 / 32px（`--space-1..8`）。
- 角丸: **0px**（すべて）。
- 影: `--shadow-lg = 0 12px 32px rgba(45,43,43,0.22)`（ダイアログとスライドパネルのみ）。それ以外は影なし。
- セクション区切りは 2px の罫線（`.hr`）、リスト行区切りは 1px `--color-divider`。

### アイコン
Lucide。使用: `mic` `mic-off` `check` `alert-triangle` `x` `chevron-down` `chevron-up` `chevron-right`（→ は `arrow-right`）`clock` `rotate-ccw` `arrow-left` `file-text`。線幅 2（チェックのみ 2.4）。

### フォーカス / 状態
`:focus-visible { outline: 2px solid var(--color-accent); outline-offset: 2px }`。ホバー/押下はアクセント ramp から（primary hover=accent-600、active=accent-700）。disabled は opacity 0.45。

### ボタン（shadcn Button のバリアントにマッピング）
- **primary**: 背景 accent (#ec3013)、文字 bg (#f3f2f2)、角丸 0、padding 8px 約14px。hover accent-600 / active accent-700。
- **secondary**: 透明背景 + 1px `--color-divider` の枠。hover は ink 7% の淡い面。
- **ghost**: 文字 accent、背景なし。hover accent 10% 面。
- **icon**: 36×36 正方形。
- ラベルはフラッシュ左寄り（幅広ボタンは左端始まり）。

---

## 画面と状態 / Screens

### 共通: デモパネル（確認用・本番では削除可）
右上固定の小パネル。画面 / マイク状態 / 面接の状態 / ビジュアライザー / 残り時間 / エラー種別 / 文字起こし切替・リセット をボタンで切り替えられる。実装では `?demo=1` や dev 限定などで出し分けると良い。tweak: `showDemoPanel`(boolean, 既定 true), `accent`(color, 既定 #ec3013)。

### 1. 開始画面 (start)
- **目的**: 面接の説明を読み、マイクを確認して開始する。
- **レイアウト**: 中央 1 カラム、`max-width: 760px`、padding `clamp(32px,6vw,72px) clamp(20px,5vw,40px)`。フラッシュ左。
- **要素（上から）**:
  1. ブランド: 18×18 の赤い正方形 + 「面接リハーサル」(Archivo 800, 15px)。
  2. h1「落ち着いて、模擬面接。」`clamp(34px,5.5vw,48px)`、max-width 16ch、text-wrap balance。
  3. 説明文「AI面接官とリアルタイムで模擬面接ができます。これまでのご経歴やご経験について、会話をしながらお伺いします。」`clamp(16px,2vw,18px)`, max-width 50ch, line-height 1.7。
  4. メタ行（flex, gap 8px 20px, 13px, neutral-700）: `clock` + 「所要 5分」/「自然な会話形式」。
  5. マイク状態ブロック（下記 5 状態のいずれか 1 つ）: flex 行、padding 16px 18px、1px divider 枠。34×34 アイコン枠 + 見出し 14px/800 + 補足 12px muted。
     - `unchecked`（背景 neutral-100, アイコン neutral-700, `mic`）: 「マイクは未確認です」/「面接の前にマイクを確認しましょう。」
     - `checking`（背景 neutral-100, 回転スピナー 20px）: 「マイクを確認しています…」/「ブラウザの許可ダイアログに応答してください。」
     - `available`（背景 neutral-100, `check` accent, 2.4）: 「マイクを利用できます」/「準備ができました。面接を始められます。」
     - `denied`（背景 accent-100, `alert-triangle` accent-700, 文字 accent-800）: 「マイクの使用が許可されていません」/「ブラウザの設定でマイクを許可してから、もう一度お試しください。」
     - `notfound`（背景 accent-100, `mic-off` accent-700）: 「マイクが見つかりません」/「マイクが接続されているかご確認のうえ、再確認してください。」
  6. アクション（flex, gap 12px）: secondary「マイクを確認」(`mic`) / primary「面接を始める」(`arrow-right`)。
  7. 注記（12px muted, max-width 56ch）: 「このアプリは練習用であり、採用結果を判定するものではありません。安心して、いつも通りにお話しください。」

### 2. 面接画面 (interview) — 最重要
- **目的**: AI と音声で会話する。今誰が話しているか・残り時間・接続/マイク状態がひと目で分かる。
- **レイアウト**: `min-height:100vh` の縦 3 分割 flex（トップバー / 中央ステージ flex:1 / ボトムバー）。フルード（メディアクエリなし、`flex-wrap`・`clamp`・`min()` で PC↔スマホ両対応）。
- **トップバー**（padding 14px clamp(16,4vw,32px), 下 2px divider, flex-wrap）:
  - 左: 14×14 赤正方形 + 「面接リハーサル」14px/800（`margin-right:auto`）。
  - 接続状態ピル（8px 角ドット + テキスト, 12px）: 接続中=neutral-400ドット/「接続しています」、接続済み=ink ドット/「接続済み」、終了処理中=neutral-400/「終了処理中」、エラー=accent/「接続エラー」。
  - マイク: `mic` + 「マイク オン」12px muted。
  - タイマー: `clock` + `mm:ss`（Archivo 800, `clamp(20px,3vw,26px)`, tabular-nums）。通常は ink（時計 opacity .55）、残り 1 分以内は accent-700 + 時計 accent。
- **残り 1 分バナー**（timeLeft ≤ 60 かつ > 0 のとき, `fadein` 0.35s）: accent-100 面, 下 1px divider, accent-800 13px, `clock` +「まもなく終了します（残り約1分）。今のお話でひと区切りつけていきましょう。」— **強い警告色にはしない**。
- **接続エラーバナー**（interviewState=error）: accent-100 面 + `alert-triangle` +「接続が不安定です。再接続しています。会話はそのまま続けていただけます。」
- **中央ステージ**（flex 縦中央, gap clamp(24,4vw,40px), padding clamp(28,5vw,56)）:
  - **ビジュアライザー**（120px 高の grid 中央）。3 スタイルを `vizStyle` で切替（すべて角丸 0・正方形ベース）:
    - `bars`: 28 本の縦バー（幅 4px, gap 3px, 全体幅 min(360px,82vw), 高 96px）。`@keyframes bar { 0%,100%{transform:scaleY(.22)} 50%{transform:scaleY(1)} }` を本ごとに duration 0.55〜1.1s / delay を散らして無限。非アクティブ時は scaleY(0.16)・opacity 0.4・アニメ停止。
    - `blocks`: 22px 角の正方形 7 個（gap 11px）。`@keyframes blk { 0%,100%{transform:scale(.55);opacity:.4} 50%{transform:scale(1);opacity:1} }`、delay を 0.12s ずつ。
    - `frame`: 中央 52px 正方形が呼吸（`sqbreathe`）＋アクティブ時に 116px の正方形枠が 2 枚外側へ拡大（`sqring`, 0.8s ずらし）。
  - **ビジュアライザーの色 = 誰が話しているか**（要件の肝）:
    - AI が聞いている(listening) = **faint / neutral-400・穏やか・アニメほぼ停止**
    - あなたが話している(user) = **ink (neutral-800)・アクティブ**
    - AI が話している(ai) = **accent 赤・アクティブ**
    - AI が考えている(thinking) = 16px 角 3 個が上下バウンド（`dotup`, accent）
    - 接続中(connecting)/終了処理(ending) = 56px の回転スピナー（ending は accent, connecting は faint）
  - 状態ラベル（中央寄せ）: 見出し `clamp(18,2.4vw,22)`/800 + 補足 13px muted。
    - connecting「接続しています」/「AI面接官と接続しています。少々お待ちください。」
    - listening「AIが聞いています」/「あなたの発言をお待ちしています。ゆっくりお話しください。」
    - user「あなたが話しています」/「あなたの声を認識しています。」
    - thinking「AIが考えています」/「いまのお話を整理しています。」
    - ai「AI面接官が話しています」/「落ち着いて聞きましょう。」
    - ending「面接を終了しています」/「会話を保存しています。」
    - error「接続エラー」/「再接続しています。会話はそのまま続けられます。」
  - 発話表示（listening/user/thinking/ai のとき, 幅 min(640px,100%), **左寄せ**）:
    - kicker「AI面接官」(11px, letter-spacing .08em, accent, 800) + AI 発話 `clamp(19,2.4vw,25)`/line-height 1.55。
    - kicker「あなた」(neutral-600) + ユーザー発話 15px/neutral-700。
    - **質問番号や「全5問中N問目」は出さない**（自然会話形式のため）。
- **ボトムバー**（上 2px divider, flex-wrap）: 左に ghost「文字起こしを開く」(`file-text`)、`flex:1` スペーサー、右に secondary「面接を終了」。**終了ボタンは赤塗りにしない**（secondary 枠線）。

### 3. 終了確認ダイアログ (showEndDialog)
- backdrop（ink 42% 面, z 80）+ 中央ダイアログ（surface 面, 影 lg, max-width 440px, padding 16px）。
- タイトル 20px「面接を終了しますか？」/ 本文 14px「終了すると会話がひと区切りとなり、フィードバックの作成に進みます。まだお話しになりたいことがあれば、このまま面接を続けられます。」
- アクション（右寄せ）: secondary「面接を続ける」/ primary「終了してフィードバックを見る」。**怖い警告表現にしない**。

### 4. 評価生成中画面 (evaluating)
- 全画面中央、gap 28px。角丸 0 の正方形ローダー（`sqring` 2 枚 + 中央 44px 正方形 `sqbreathe`, accent）。
- h2「面接内容を振り返っています」`clamp(24,3.5vw,32)` / 補足 muted「会話の内容は保存されています。フィードバックを作成していますので、少しだけお待ちください。」（**内容が失われていない安心感**）。
- 不定進捗バー: track neutral-200 幅 min(320px,80%) 高 4px、中の 32% 幅 accent ブロックが `@keyframes track { 0%{translateX(-110%)} 100%{translateX(360%)} }` 1.4s。

### 5. 結果画面 (results)
- **レイアウト**: 中央 1 カラム、max-width 840px、padding 開始画面と同様。
- ヘッダー: ブランド + 右に `tag-neutral`「面接完了」。h1「おつかれさまでした。」`clamp(30,5vw,44)`。メタ行 14px:「面接時間 05:00」（時間は 800/tabular）「形式 自然な会話形式」。`.hr`。
- **総評**: accent kicker「総評」+ 段落 `clamp(16,2vw,18)`/line-height 1.7, max-width 64ch。**単一の総合点・採用確率・合格率・人格評価は出さない**。
- 3 列グリッド（`repeat(auto-fit,minmax(240px,1fr))`, gap clamp(24,4vw,40)。スマホで自動 1 列）:
  - **よかった点**（h3 19px + 12px muted 補足「今回うまくできていたところです。」）: 各行に 8px 角の **accent 塗り** マーカー + テキスト 14px、行下 1px divider。最大 3 件。
  - **次に伸ばせる点**: マーカーは **neutral-700 塗り**（否定色にしない）。補足「できていない点ではなく、次の練習で伸びるところです。」最大 3 件。
  - **次回の練習課題**: マーカーは **accent の枠線のみ**（2px 枠, 塗りなし）。補足「次の面接練習で試してみましょう。」最大 3 件。
- `.hr`。**会話全文**: secondary の全幅ボタン（`btn-block`, 左右端揃え）「会話全文を表示/閉じる」+ `chevron-down`/`up`。**既定は折りたたみ**。開くと 1px 枠内に文字起こし（下記）を表示。
- アクション: primary「もう一度面接する」(`rotate-ccw`) / secondary「最初の画面へ戻る」。

### 6. エラー状態 (error, errorType 4 種)
- 中央 max-width 560px。48px 角の accent-100 面に `alert-triangle`(accent-700)。h1 `clamp(26,4vw,36)` + 説明 16px/line-height 1.7 muted。**技術的なエラーコードは出さない**。
- アクション（flex-wrap）: primary「再試行」(`rotate-ccw`) / （dropped・feedback のみ）secondary「取得済みの会話を見る」/ secondary「最初の画面へ戻る」(`arrow-left`)。
- 文言:
  - `mic`「マイクを利用できません」/「マイクの使用が許可されていないため、面接を始められません。ブラウザの設定でマイクの使用を許可してから、もう一度お試しください。」
  - `connect`「AI面接官に接続できません」/「ただいま接続が混み合っているか、通信が不安定なようです。少し時間をおいてから、もう一度お試しください。」
  - `dropped`「接続が途切れました」/「面接の途中で接続が切れてしまいました。ここまでの会話は保存されています。もう一度接続するか、これまでの内容をご確認いただけます。」
  - `feedback`「フィードバックを作成できませんでした」/「面接内容の振り返りに失敗しました。会話の記録は保存されていますので、もう一度お試しいただけます。」

### 文字起こしパネル（面接画面・エラー画面から開く共通オーバーレイ）
- 右からスライドイン（`@keyframes slidein`, 0.28s）。幅 min(400px,100%)、全高、surface 面、左 2px divider、影 lg、z 70。backdrop（ink 42%）クリックで閉じる。
- ヘッダー: 「会話の文字起こし」16px/800 + 補足 11px「面接と並行して記録されています」+ icon ボタン `x`。
- 本文（overflow auto）: 各ターン = kicker（AI=accent /「あなた」=neutral-600, 10px, 大文字化, .1em）+ テキスト 14px/1.65、行下 1px divider。
- **文字起こしは主役ではない**。既定は非表示、開いたときだけオーバーレイ表示。

---

## インタラクションと状態遷移 / Interactions & Behavior
- `checkMic()`: micState を `checking` → 1.3s 後 `available`（モック）。
- `startInterview()`: screen=`interview`, interviewState=`connecting`, timeLeft=300 → 1.5s 後 `listening`。
- タイマー: 1s ごとに、interviewState が listening/user/thinking/ai かつダイアログ非表示のときだけ `timeLeft--`。0 で `finish()`。
- `finish()`: screen=`evaluating` → 2.7s 後 `results`。
- 終了ボタン → `requestEnd()`（ダイアログ表示）。確定 `confirmEnd()`: interviewState=`ending` → 0.9s 後 `finish()`。キャンセルで戻る。
- 結果の「もう一度面接する」「最初へ」→ `restart()`（start へリセット）。
- エラーの「再試行」`retry()`: mic→start に戻して checkMic、feedback→finish、その他→startInterview。「取得済みの会話を見る」→ 文字起こしパネルを開く。
- アニメは控えめ（状態変化のみ）。派手/ゲーム的演出は禁止。

## 状態管理 / State Management
単一のステートで管理（後で Realtime API に差し替えやすいよう、状態遷移関数を UI から分離）:
```
screen: 'start' | 'interview' | 'evaluating' | 'results' | 'error'
micState: 'unchecked' | 'checking' | 'available' | 'denied' | 'notfound'
interviewState: 'connecting' | 'listening' | 'user' | 'thinking' | 'ai' | 'ending' | 'error'
vizStyle: 'bars' | 'blocks' | 'frame'
transcriptOpen: boolean   resultOpen: boolean   showEndDialog: boolean
errorType: 'mic' | 'connect' | 'dropped' | 'feedback'
timeLeft: number(sec, 既定 300)
```
Realtime API 接続時のマッピング指針: 音声セッション接続=connecting、VAD がユーザー発話検知=user、応答生成待ち=thinking、TTS 再生中=ai、無音待機=listening。これらを上記 interviewState に橋渡しするアダプタ層を 1 つ設ける。

## モックデータ / Mock data
会話（サンプル、要件指定どおり）:
1. AI「本日はよろしくお願いします。まず、これまでのご経歴を簡単に教えてください。」
2. あなた「これまで主にWebアプリケーションの開発を担当してきました。」
3. AI「その中で、特にご自身の担当範囲が広かったプロジェクトについて教えていただけますか？」

面接画面の表示: AI 発話=「その中で、特にご自身の担当範囲が広かった…」/ ユーザー発話=「これまで主にWebアプリケーションの開発を担当してきました。」

結果:
- 面接時間: 05:00
- 総評:「全体を通して落ち着いて受け答えができていました。ご自身の経験を、具体的な例を交えて丁寧に伝えようとする姿勢が伝わってきます。話の要点を先に示すことを意識すると、内容がより分かりやすく相手に届くはずです。」
- よかった点: ①落ち着いた声のトーンで、最後まで丁寧に受け答えできていました。②ご自身の担当領域を、具体的な例を交えて説明できていました。③相手の質問をよく聞いてから答える姿勢が見られました。
- 次に伸ばせる点: ①結論を先に述べてから理由を続けると、より伝わりやすくなります。②具体的な数字や成果を一つ加えると、説得力が高まります。③一つの回答を少し短くまとめると、会話にリズムが生まれます。
- 次回の練習課題: ①自己紹介を60秒でまとめる練習をしてみましょう。②担当プロジェクトを「課題・行動・結果」で整理してみましょう。③想定質問に対して、結論から話す練習を取り入れてみましょう。

## 推奨コンポーネント分割（Next.js）
```
app/page.tsx                     // 画面ルーター（screen state 保持）
components/interview/
  InterviewProvider.tsx          // 状態管理 + Realtime アダプタ差込ポイント
  Visualizer.tsx                 // vizStyle × interviewState でレンダリング
  StartScreen.tsx  MicStatus.tsx
  InterviewScreen.tsx  TopBar.tsx  TranscriptPanel.tsx  EndDialog.tsx
  EvaluatingScreen.tsx  ResultsScreen.tsx  ErrorScreen.tsx
  DemoPanel.tsx                  // 確認用（dev 限定）
lib/interview-machine.ts         // 状態遷移（UI から分離、API 差し替え容易に）
```
shadcn/ui: Button（バリアントを上記 primary/secondary/ghost/icon に対応）, Dialog（終了確認）, Sheet（文字起こし右スライド）, Collapsible（会話全文）, Badge（タグ）。すべて角丸 0・Modernist トークンで上書き。

## Files
- `面接リハーサル.dc.html` — デザイン本体（全画面・全状態を含むプロトタイプ）。ブラウザで直接開けます。右上デモパネルで全状態を確認可。
- `styles.css` — Modernist デザインシステムのトークン + コンポーネント CSS（配色・書体・余白の一次ソース）。
