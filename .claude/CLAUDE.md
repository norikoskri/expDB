# Claude Code 開発ガイド

このファイルはClaude Code（AI）向けの開発指示書です。

---

## プロジェクト概要

**キャリア壁打ちアプリ** — ikumado「ワーママキャリア図鑑」の40人分のキャリアストーリーをデータベースとし、ワーママのキャリア悩みをAI対話で具体化 → 近い経験のストーリーを提示 → AI壁打ちチャットを提供するアプリ。

---

## 技術スタック

| カテゴリ | 技術 |
|---|---|
| フレームワーク | Next.js 16 (App Router) + TypeScript |
| スタイリング | Tailwind CSS |
| AI API | Claude API (`@anthropic-ai/sdk`, claude-sonnet-4) |
| データ | JSONファイル（`data/stories.json`、図鑑40人分） |
| デプロイ | Vercel |

---

## 現在の開発状況

### 完了済み

| Phase | 内容 | 状態 |
|---|---|---|
| Phase 1 | データ準備（docx→JSON構造化、型定義更新） | 完了 |
| Phase 2 | 既存コード整理（不要機能削除、リネーム、Supabase依存削除） | 完了 |
| Phase 3 | コア機能改修（プロンプト特化、マッチングロジック、壁打ちトーン） | 完了 |

### 次のステップ（残タスク）

| Phase | 内容 | 状態 |
|---|---|---|
| Phase 4 | UI/UX改善 | 未着手 |
| Phase 5 | テスト・デプロイ | 未着手 |

詳細は `specs/tasks.md` を参照。

---

## Phase 4: UI/UX改善（次回作業）

### 4.1 レスポンシブデザイン
- 全コンポーネントをスマホ・タブレット・PCで正しく表示
- モバイル（640px以下）: 1カラム
- タブレット（768px以上）: 2カラム
- PC（1024px以上）: メイン + サイドバー

### 4.2 デザインの統一
- カラーパレットの統一（ワーママ向け安心感のあるトーン）
- タイポグラフィの整理
- 現状の `primary-600` 等のカラーが Tailwind CSS 4 で正しく適用されているか確認

### 4.3 ローディング・エラー表示
- AI応答中のローディング表示改善
- エラー時の適切なメッセージ表示

---

## Phase 5: テスト・デプロイ

### 5.1 動作確認
- [ ] 悩み具体化（ConcernChat）が正常に動作する
- [ ] ストーリーマッチング（StoryList）が期待通りに動作する
- [ ] AI壁打ち（CoachChat）が体験者の視点で対話する
- [ ] 40人分のデータが正しく表示される

### 5.2 ビルド・デプロイ
- `npm run build` がエラーなく通ること（確認済み）
- Vercel環境変数の更新（`ANTHROPIC_API_KEY` に変更、旧Supabase/OpenAI系を削除）
- GitHub push → Vercel自動デプロイ
- 公開URLで動作確認

---

## 今後の検討事項（Phase 4-5完了後）

- [ ] ikumadoコミュニティへの導線（CTA）— 要件未定
- [ ] Phase 2の方針（同じアプリを拡張 or 別アプリ）
- [ ] メンバー限定データ活用の認証設計

---

## 開発ログ

| 日付 | 内容 |
|---|---|
| 初期 | sodan（汎用相談アプリ）として実装 |
| 2026-01-07 | Supabase統合完了 |
| 2026-04-03 | キャリア壁打ちアプリに要件変更。仕様書書き直し |
| 2026-04-03 | Phase 1-3 完了（データJSON化、コード整理、コア機能改修） |
| 2026-04-03 | OpenAI→Claude API切替、Supabase依存削除 |

---

## つまずきポイント

| 問題 | 解決方法 |
|---|---|
| Vercel 404エラー | Root Directoryの設定を確認 |
| ビルド時にANTHROPIC_API_KEY未設定エラー | claude.ts で throw ではなく空文字フォールバックに変更 |
| .nextキャッシュに古い型定義が残る | `rm -rf .next` 後に再ビルド |

---

## 開発時の注意事項

1. **データソース**: `data/stories.json`（JSON埋め込み、DBなし）
2. **セキュリティ**: 環境変数は `.env.local` を使用
3. **型安全**: `types/index.ts` の型定義を活用
4. **仕様書参照**: `specs/` 配下の requirements.md / design.md / tasks.md

---

## 関連ドキュメント

- `specs/requirements.md` — 要件定義
- `specs/design.md` — 設計書
- `specs/tasks.md` — 実装タスク
- `docs/キャリア図鑑本　紙入稿用_20251130v10千木良.docx` — 元データ（出版物）
- `scripts/parse_docx.py` — docx→JSONパーサー
