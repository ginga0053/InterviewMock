# 面接リハーサル

OpenAI Realtime API を使った、日本語の音声模擬面接 Web アプリです。
固定の質問リストは持たず、AI 面接官が応募者の回答に応じて確認や深掘りをしながら、
5 分間の面接を自然に進行します。終了後に文字起こしと練習用フィードバックを表示します。

## 動かす

Node.js 20 以上が必要です。

```bash
npm install
```

`.env.example` をコピーして `.env.local` を作り、OpenAI の API キーを設定します。

```bash
cp .env.example .env.local
```

```env
OPENAI_API_KEY=sk-...
```

開発サーバーを起動します。

```bash
npm run dev
```

<http://localhost:3000> を開き、「マイクを確認」→「面接を始める」の順に進みます。
マイクは HTTPS か `localhost` でのみ利用できます。

### 環境変数

| 変数 | 既定値 | 用途 |
| --- | --- | --- |
| `OPENAI_API_KEY` | （必須） | サーバー側でのみ使用。ブラウザへは渡しません |
| `OPENAI_REALTIME_MODEL` | `gpt-realtime` | 音声会話のモデル |
| `OPENAI_EVALUATION_MODEL` | `gpt-4.1-mini` | 終了後のフィードバック生成 |
| `OPENAI_REALTIME_VOICE` | `marin` | 面接官の声 |
| `OPENAI_TRANSCRIPTION_MODEL` | `gpt-4o-transcribe` | 応募者の音声の文字起こし |
| `OPENAI_VAD_EAGERNESS` | `low` | 発話終了判定の積極さ（`low` / `auto` / `medium` / `high`） |
| `RATE_LIMIT_SESSION_REQUESTS` | `5` | 1ウィンドウ内の短期認証情報発行回数 |
| `RATE_LIMIT_EVALUATION_REQUESTS` | `10` | 1ウィンドウ内の評価生成回数 |
| `RATE_LIMIT_WINDOW_SECONDS` | `600` | レート制限のウィンドウ秒数 |

既定値は [`lib/openai/config.ts`](lib/openai/config.ts) にまとまっています。モデル名を
コード中へ散らさず、ここだけを変更してください。

### スクリプト

```bash
npm run dev        # 開発サーバー
npm run build      # 本番ビルド
npm run test       # 単体テスト（vitest）
npm run typecheck  # 型チェック
npm run lint       # ESLint
```

## 設計の要点

### 会話は AI、制御はアプリ

アプリ側は質問配列も質問番号も持ちません。面接官へは「扱うべきテーマ」と会話フェーズだけを
渡し（[`lib/interview/prompt.ts`](lib/interview/prompt.ts)）、深掘りするかどうかは面接官が判断します。
アプリが担当するのは接続、マイク、時間、文字起こし、終了、講評生成です。

### 時間制

面接は質問数ではなく経過時間で進みます。タイマーはブラウザ側の実時計で管理し、モデルの
時間感覚には依存しません。

- 残り 60 秒：`session.update` で「締めへ向かう」指示を追加します
- 残り 0 秒：VAD の自動応答を止め、`response.create` で締めの発話だけを求めます
- 締めの発話が完了したら切断し、フィードバック生成へ進みます
- 締めが完了しない場合も 12 秒で強制的に切断し、取得済みの会話で先へ進みます

### 認証

標準の API キーはサーバーの環境変数だけに置きます。ブラウザは
`POST /api/realtime/session` が発行する短期認証情報（`ek_…`）で WebRTC 接続します。

```mermaid
flowchart LR
    B["ブラウザ"] -->|"短期認証情報を要求"| N["Next.js API"]
    N -->|"通常のAPIキーで発行"| O["OpenAI API"]
    B <-->|"WebRTC 音声・イベント"| O
    B -->|"文字起こし"| N
    N -->|"面接後の講評生成"| O
```

### API

| エンドポイント | 内容 |
| --- | --- |
| `POST /api/realtime/session` | 短期認証情報と Realtime セッションを発行 |
| `POST /api/interview/evaluate` | 確定した文字起こしから構造化フィードバックを生成 |

`evaluate` は件数・文字数の上限を超えるリクエストを 400 で拒否します。応答は
JSON Schema で構造化し、UI へ渡す前に再検証します。

両 API はブラウザからのクロスサイトリクエストを拒否し、接続元ごとにレート制限します。
組み込みのカウンターは単一 Node.js プロセス向けです。複数インスタンスや Serverless へ
デプロイするときは、信頼できるプロキシで接続元ヘッダーを上書きし、Redis やホスティング
基盤の共有レート制限も必ず設定してください。OpenAI プロジェクト側の月次予算とアラートも
併用します。

## プライバシーと安全な利用

- マイク音声は Realtime API、文字起こしはフィードバック生成のため OpenAI へ送信されます
- このアプリ自身は録音、文字起こし、面接履歴を DB やファイルへ保存しません
- デプロイ先や OpenAI におけるログ・データの取り扱いは、各環境の設定と規約に従います
- 会社名、顧客名、未公開案件、個人情報、認証情報などの機密情報を入力しないでください
- 公開運用では、プライバシーポリシー、利用規約、問い合わせ先を運営者が別途提示してください

## 公開前チェック

```bash
npm ci
npm run lint
npm run typecheck
npm test
npm run build
npm audit --audit-level=moderate
```

GitHub Actions でも同じ検査を実行します。依存関係の警告を無視した状態でデプロイしないで
ください。また、本リポジトリにはライセンスを意図的に同梱していません。再利用を許可する
場合は、権利を保有していることを確認したうえで適切な `LICENSE` を追加してください。

## 構成

```text
app/
  page.tsx                          画面ルーター
  api/realtime/session/route.ts     短期認証情報の発行
  api/interview/evaluate/route.ts   フィードバック生成
components/interview/               画面とパーツ
hooks/
  use-realtime-interview.ts         セッション全体のオーケストレーション
  use-interview-timer.ts            実時計ベースの残り時間
lib/
  interview/machine.ts              状態の導出・時間計算（純粋関数）
  interview/transcript.ts           文字起こしの集約と評価用ペイロード
  interview/realtime-events.ts      Realtime イベント → アプリの操作
  interview/validation.ts           入出力の検証
  interview/prompt.ts               面接官と評価のプロンプト
  realtime/connection.ts            WebRTC 接続（React 非依存）
  openai/                           サーバー側の OpenAI 呼び出し
tests/                              単体テスト
```

WebRTC 接続・イベント変換・UI 状態は分離してあります。Realtime の仕様が変わった場合、
イベント名の対応は `lib/interview/realtime-events.ts` の 1 ファイルで吸収できます。

## デザイン

デザインシステムは **Modernist**（フラット・Archivo 一書体・赤 1 色アクセント・角丸 0px・
2px の罫線）です。トークンとコンポーネントクラスは
[`app/globals.css`](app/globals.css) にあり、一次ソースは
[`design_handoff_ai_interview/`](design_handoff_ai_interview) のハンドオフ一式です。

`?demo=1` を付けて開くと右上にデモパネルが出ます。API キーなしで全画面・全状態
（マイク状態、面接の状態、ビジュアライザー 3 種、残り 1 分、エラー 4 種）を確認できます。

## 手動テストの観点

- マイク許可から面接開始まで進める
- AI と自然に複数ターン会話できる
- 回答途中の短い間で AI が割り込みすぎない（`OPENAI_VAD_EAGERNESS` で調整）
- AI の発話中にユーザーが割り込める
- AI が一度に複数の質問をしない／同じ相づちを繰り返さない
- 残り 1 分でバナーが出て、面接が締めへ向かう
- 時間終了後に新しい質問をしない
- 手動終了できる
- 終了後に会話履歴と講評が表示される
- 切断時にマイクが停止する

会話の挙動に問題が出た場合は、まず `OPENAI_VAD_EAGERNESS` を調整し、再現した場合にだけ
プロンプトへルールを足してください。最初から細かく増やさない方針です。

## MVP の範囲外

ログイン、DB 保存、履歴書・ES の読み込み、求人票の解析、面接履歴、録音の保存、
アバターや映像、独自の深掘り判定ロジック、滑舌や感情の分析、採用合否・採用確率の判定は
含みません。音声データはサーバーにも DB にも保存しません。

本アプリのフィードバックは練習支援であり、採用判断ではありません。
