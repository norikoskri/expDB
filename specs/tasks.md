# 実装タスク

**プロジェクト名**: キャリア壁打ちアプリ
**作成日**: 2026-04-03（旧sodan仕様から書き直し）

---

## 全体の進め方

```
Phase 1: データ準備（図鑑データの構造化・JSON化）
    ↓
Phase 2: 既存コードの整理（不要機能の削除・リネーム）
    ↓
Phase 3: コア機能の改修（プロンプト・マッチング・壁打ち）
    ↓
Phase 4: UI/UX改善
    ↓
Phase 5: テスト・デプロイ
```

---

## Phase 1: データ準備

### 1.1 キャリア図鑑データの構造化

**タスク**: docxから40人分のデータを抽出し、`data/stories.json` を作成

**ソース**: `docs/キャリア図鑑本　紙入稿用_20251130v10千木良.docx`

**実装内容**:
- Pythonスクリプト等でdocxをパース
- 1人分ごとに構造化（基本情報・キャリア・モチベーショングラフ・メッセージ・価値観）
- 章の分類（6章）を付与
- `data/stories.json` として保存

**完了条件**:
- [ ] 40人全員分のデータが構造化されている
- [ ] JSON形式で `data/stories.json` に保存されている
- [ ] TypeScriptの型定義（`types/index.ts`）と整合している

---

### 1.2 型定義の更新

**タスク**: `types/index.ts` を新しいデータモデルに更新

**参照**: @specs/design.md のデータモデル

**完了条件**:
- [ ] Story, StoryProfile, StoryCareer, StoryLifestyle, Chapter 型が定義されている
- [ ] ClarifiedConcern 型が更新されている（careerType追加）
- [ ] 旧型定義（Experience等）が削除されている
- [ ] TypeScriptエラーがない

---

## Phase 2: 既存コードの整理

### 2.1 不要ファイルの削除

**タスク**: 旧仕様で使っていた不要なコード・ページを削除

**削除対象**:
- `app/manage/` — 体験談管理ページ
- `components/ExperienceForm.tsx` — 体験談フォーム
- `components/ExperienceManagement.tsx` — 体験談管理
- `lib/storage/supabase.ts` — Supabase連携
- `lib/storage/localStorage.ts` — localStorage操作（体験談用）
- `lib/services/experienceService.ts` — 旧体験談サービス
- `app/stats/` — 統計ページ（空）

**完了条件**:
- [ ] 不要ファイルが削除されている
- [ ] ビルドエラーがない

---

### 2.2 コンポーネントのリネーム・整理

**タスク**: 旧名称を新名称に合わせる

| 旧 | 新 | 備考 |
|---|---|---|
| ExperienceList.tsx | StoryList.tsx | ストーリーリスト |
| ExperienceDetail.tsx | StoryDetail.tsx | ストーリー詳細 |
| ConsultantChat.tsx | CoachChat.tsx | AI壁打ちチャット |
| ConcernChat.tsx | ConcernChat.tsx | そのまま（悩み具体化） |
| `app/api/consult/` | `app/api/coach/` | AI壁打ちAPI |

**完了条件**:
- [ ] ファイル名・コンポーネント名が更新されている
- [ ] importパスが修正されている
- [ ] ビルドエラーがない

**依存**: 2.1

---

### 2.3 Supabase依存の削除

**タスク**: Supabase関連のコード・設定を削除

**実装内容**:
- `@supabase/supabase-js` をpackage.jsonから削除
- 環境変数（`NEXT_PUBLIC_SUPABASE_*`）の参照を削除
- `.env.example` から Supabase関連を削除

**完了条件**:
- [ ] Supabaseへの依存がゼロになっている
- [ ] `npm install` が正常に完了する

**依存**: 2.1

---

## Phase 3: コア機能の改修

### 3.1 ストーリーサービスの実装

**タスク**: `lib/services/storyService.ts` を作成

**参照**: @specs/design.md のマッチングロジック

**実装内容**:
- `getAllStories()` — 全ストーリー取得（JSONから読み込み）
- `getStoryById(id)` — ID指定取得
- `matchStories(concern)` — 悩みに基づくマッチング（構造化データ活用）
- `getStoriesByChapter(chapter)` — 章でフィルタ

**完了条件**:
- [ ] JSONデータの読み込みが動作する
- [ ] マッチングロジックが動作する（キーワード + 構造化データ）
- [ ] TypeScriptエラーがない

**依存**: 1.1, 1.2

---

### 3.2 プロンプトの更新

**タスク**: `lib/ai/prompts.ts` をワーママ特化 + 壁打ちトーンに更新

**参照**: @specs/design.md のAI機能設計

**実装内容**:
- `CONCERN_CLARIFICATION_PROMPT` — キャリア×育児文脈に特化
- `createCoachPrompt(story)` — 壁打ちパートナーのトーンに変更

**完了条件**:
- [ ] プロンプトがワーママ文脈に特化している
- [ ] 壁打ちのトーンが「アドバイザー」ではなく「パートナー」になっている

---

### 3.3 悩み具体化APIの改修

**タスク**: `app/api/clarify-concern/route.ts` を更新

**実装内容**:
- プロンプトの差し替え
- キャリアタイプ（章）の推定をレスポンスに含める

**完了条件**:
- [ ] ワーママ文脈の対話ができる
- [ ] 具体化された悩みにキーワード + キャリアタイプが含まれる

**依存**: 3.2

---

### 3.4 AI壁打ちAPIの改修

**タスク**: `app/api/consult/route.ts` → `app/api/coach/route.ts` にリネーム＆更新

**実装内容**:
- プロンプトの差し替え（壁打ちパートナートーン）
- ストーリーデータの読み込み方式をJSON対応に変更

**完了条件**:
- [ ] ストーリーをベースにした壁打ちチャットが動作する
- [ ] ストリーミングレスポンスが正常に返る
- [ ] トーンが壁打ちパートナーになっている

**依存**: 3.1, 3.2

---

### 3.5 メインページの改修

**タスク**: `app/page.tsx` を新コンポーネントに対応させる

**実装内容**:
- StoryList / StoryDetail / CoachChat への差し替え
- フロー: ConcernChat → StoryList → StoryDetail → CoachChat

**完了条件**:
- [ ] 一連のフロー（悩み具体化 → ストーリー提示 → 壁打ち）が動作する

**依存**: 3.1, 3.3, 3.4

---

## Phase 4: UI/UX改善

### 4.1 レスポンシブデザイン

**タスク**: 全コンポーネントをレスポンシブ対応

**完了条件**:
- [ ] スマホ・タブレット・PCで正しく表示される

**依存**: Phase 3完了

---

### 4.2 デザインの統一

**タスク**: カラーパレット・タイポグラフィの統一

**完了条件**:
- [ ] 全体的に統一された配色になっている
- [ ] ワーママ向けの安心感のあるトーン

**依存**: Phase 3完了

---

### 4.3 ローディング・エラー表示

**タスク**: AI応答中のローディング、エラー時のメッセージ

**完了条件**:
- [ ] ローディング状態がわかりやすい
- [ ] エラー時に適切なメッセージが表示される

**依存**: Phase 3完了

---

## Phase 5: テスト・デプロイ

### 5.1 動作確認

**確認内容**:
- [ ] US-1: 悩みの具体化が動作する
- [ ] US-2: ストーリーのマッチング・表示が動作する
- [ ] US-3: AI壁打ちチャットが動作する
- [ ] 40人分のデータが正しく表示される

---

### 5.2 ビルド・デプロイ

**タスク**:
```bash
npm run build
```

**完了条件**:
- [ ] ビルドエラーがない
- [ ] Vercelにデプロイされている
- [ ] 公開URLで動作確認できる

---

## 全体の完了条件

- [ ] すべてのPhaseが完了している
- [ ] @specs/requirements.md のすべての必須ユーザーストーリーの受け入れ基準を満たす
- [ ] 悩みの具体化 → ストーリー提示 → AI壁打ちの一連のフローが動作する
- [ ] キャリア図鑑40人分のデータが正しく機能する
- [ ] Vercelにデプロイされている

---

**作成日**: 2026-04-03
