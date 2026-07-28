import type { Evaluation, TranscriptMessage } from "./types";

/**
 * Sample content for the demo panel only, so every screen can be reviewed
 * without an API key. Never used once a real interview has produced data.
 */
export const DEMO_MESSAGES: TranscriptMessage[] = [
  {
    id: "demo-1",
    role: "assistant",
    text: "本日はよろしくお願いします。まず、これまでのご経歴を簡単に教えてください。",
    isFinal: true,
    createdAt: 0,
  },
  {
    id: "demo-2",
    role: "user",
    text: "これまで主にWebアプリケーションの開発を担当してきました。",
    isFinal: true,
    createdAt: 1,
  },
  {
    id: "demo-3",
    role: "assistant",
    text: "その中で、特にご自身の担当範囲が広かったプロジェクトについて教えていただけますか？",
    isFinal: true,
    createdAt: 2,
  },
];

export const DEMO_EVALUATION: Evaluation = {
  summary:
    "全体を通して落ち着いて受け答えができていました。ご自身の経験を、具体的な例を交えて丁寧に伝えようとする姿勢が伝わってきます。話の要点を先に示すことを意識すると、内容がより分かりやすく相手に届くはずです。",
  strengths: [
    "落ち着いた声のトーンで、最後まで丁寧に受け答えできていました。",
    "ご自身の担当領域を、具体的な例を交えて説明できていました。",
    "相手の質問をよく聞いてから答える姿勢が見られました。",
  ],
  improvements: [
    "結論を先に述べてから理由を続けると、より伝わりやすくなります。",
    "具体的な数字や成果を一つ加えると、説得力が高まります。",
    "一つの回答を少し短くまとめると、会話にリズムが生まれます。",
  ],
  nextPractice: [
    "自己紹介を60秒でまとめる練習をしてみましょう。",
    "担当プロジェクトを「課題・行動・結果」で整理してみましょう。",
    "想定質問に対して、結論から話す練習を取り入れてみましょう。",
  ],
};
