# sodan - AI相談プラットフォーム

ユーザーの悩みを具体化し、関連する体験談を提供、体験者の視点でAIが相談に乗るプラットフォーム

---

## プロジェクト概要

ユーザーが抱える悩みをAIとの対話を通じて具体化し、関連する体験談を検索・提供します。選択した体験談をもとに、体験者の視点でAIが相談に応じることで、より実践的なアドバイスを提供します。

### 主な機能

- **悩み具体化チャット**: AIとの対話（3回の質問）で悩みを明確化
- **体験談検索**: キーワードとタグによる関連体験談のスコアリング検索
- **AI相談**: 選択した体験談をコンテキストとしたAI相談
- **体験談管理**: 体験談の追加・編集・削除、タグ自動提案

---

## 技術スタック

| カテゴリ | 技術 |
|---------|------|
| フロントエンド | Next.js 16 (App Router), TypeScript, Tailwind CSS |
| AI | OpenAI API (GPT-4) |
| データベース | Supabase (PostgreSQL) |
| デプロイ | Vercel |

---

## セットアップ

### 前提条件

- Node.js 18以上
- npm

### インストール

```bash
npm install
```

### 環境変数

`.env.local` ファイルを作成:

```bash
# OpenAI API Key
OPENAI_API_KEY=your-openai-api-key

# Supabase
NEXT_PUBLIC_SUPABASE_URL=your-supabase-url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-supabase-anon-key
```

- OpenAI APIキー: [OpenAI Platform](https://platform.openai.com/api-keys)
- Supabase: [Supabase](https://supabase.com/)

### 開発サーバー起動

```bash
npm run dev
```

[http://localhost:3000](http://localhost:3000) で確認。

---

## デプロイ

```bash
git add .
git commit -m "Update"
git push origin main
```

Vercel が自動でデプロイ。

---

## ディレクトリ構成

```text
.
├── app/                    # Next.js App Router
│   ├── api/                # APIルート
│   │   ├── clarify-concern/    # 悩み具体化API
│   │   └── consult/            # AI相談API
│   ├── manage/             # 体験談管理ページ
│   ├── page.tsx            # メインページ
│   └── globals.css         # グローバルスタイル
├── components/             # Reactコンポーネント
│   ├── ui/                 # UIコンポーネント
│   ├── ConcernChat.tsx     # 悩み具体化チャット
│   ├── ConsultantChat.tsx  # AI相談チャット
│   ├── ExperienceList.tsx  # 体験談リスト
│   ├── ExperienceDetail.tsx # 体験談詳細
│   └── ExperienceForm.tsx  # 体験談フォーム
├── lib/                    # ユーティリティ
│   ├── ai/                 # AI関連
│   ├── services/           # サービス層
│   └── storage/            # データストレージ
│       ├── localStorage.ts # localStorage操作
│       └── supabase.ts     # Supabase操作
├── types/                  # TypeScript型定義
└── docs/                   # ドキュメント
```

---

## 使い方

### 1. 悩みを相談する

1. トップページで悩みを入力
2. AIとの対話（3回の質問）で悩みを具体化
3. 「体験談を検索する」をクリック

### 2. 体験談を選ぶ

1. 検索結果から興味のある体験談を選択
2. 体験談の詳細を確認
3. 「この体験談を参考に相談する」をクリック

### 3. AI相談

1. 選択した体験談をもとにAIが相談に応じます
2. 体験者の視点から実践的なアドバイスを受けられます

---

## 検索アルゴリズム

体験談検索は以下のスコアリングで行われます:

| マッチ箇所 | キーワード | 重要ワード |
|-----------|-----------|-----------|
| タイトル | +5点 | +3点 |
| 本文 | +3点 | +2点 |
| タグ | +4点 | +3点 |
| タグ完全一致 | +3点 | +2点 |

---

## 注意事項

- **API制限**: OpenAI APIの利用制限に注意してください
- **セキュリティ**: `.env.local`ファイルは絶対にGitにコミットしないでください

---

## ライセンス

MIT License
