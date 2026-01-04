# 実装タスク

**プロジェクト名**: sodan
**作成日**: 2025-12-07

---

## 📋 タスク概要

### 全体の進め方

```
Phase 1: 環境セットアップ
    ↓
Phase 2: 基盤実装（型定義・サービス層）
    ↓
Phase 3: 体験談管理機能
    ↓
Phase 4: 悩み相談機能
    ↓
Phase 5: AI相談機能
    ↓
Phase 6: UI/UX改善
    ↓
Phase 7: テスト・デプロイ
```

### 推定時間
- Phase 1: 10-15分
- Phase 2: 30-45分
- Phase 3: 60-90分
- Phase 4: 90-120分
- Phase 5: 60-90分
- Phase 6: 45-60分
- Phase 7: 20-30分

**合計**: 約5-7時間

---

## Phase 1: 環境セットアップ（10-15分）

### 1.1 プロジェクト初期化

**タスク**: Next.jsプロジェクトを作成

```bash
npx create-next-app@latest . --typescript --tailwind --app --no-src
```

**設定内容**:
- ✅ TypeScript
- ✅ Tailwind CSS
- ✅ App Router
- ❌ src/ ディレクトリは使用しない

**完了条件**:
- [ ] プロジェクトが生成される
- [ ] `npm run dev` でローカルサーバーが起動する（http://localhost:3000）
- [ ] デフォルトのNext.jsページが表示される

---

### 1.2 必要なパッケージのインストール

**タスク**: Claude API SDKとその他依存パッケージをインストール

```bash
npm install @anthropic-ai/sdk uuid
npm install -D @types/uuid
```

**完了条件**:
- [ ] package.jsonに依存関係が追加される
- [ ] node_modules/にパッケージがインストールされる

---

### 1.3 環境変数の設定

**タスク**: `.env.local` ファイルを作成

```bash
# .env.local
ANTHROPIC_API_KEY=your_api_key_here
```

**完了条件**:
- [ ] `.env.local` ファイルが作成される
- [ ] `.gitignore` に `.env.local` が含まれていることを確認
- [ ] APIキーを設定（後で実際のキーに置き換え）

---

### 1.4 ディレクトリ構成の作成

**タスク**: 必要なディレクトリを作成

```bash
mkdir -p components/ui
mkdir -p lib/ai
mkdir -p lib/services
mkdir -p lib/storage
mkdir -p types
mkdir -p app/api/clarify-concern
mkdir -p app/api/search-experiences
mkdir -p app/api/consult
mkdir -p app/manage
mkdir -p app/stats
```

**完了条件**:
- [ ] すべてのディレクトリが作成される

---

### 1.5 Git初期化とコミット

**タスク**: Gitリポジトリを初期化し、初回コミット

```bash
git add .
git commit -m "feat: Initialize Next.js project with TypeScript and Tailwind CSS"
```

**完了条件**:
- [ ] Git初回コミットが完了
- [ ] `.env.local` がコミットされていないことを確認

---

## Phase 2: 基盤実装（30-45分）

### 2.1 型定義の作成

**タスク**: `types/index.ts` を作成

**参照**: [@specs/design.md](specs/design.md) のデータモデル

**実装内容**:
```typescript
// Experience, ClarifiedConcern, Message, Consultation, ChatMessage, Stats
```

**完了条件**:
- [ ] すべての型定義が作成されている
- [ ] TypeScriptエラーがない
- [ ] エクスポートが正しく設定されている

---

### 2.2 localStorageサービスの実装

**タスク**: `lib/storage/localStorage.ts` を作成

**参照**: [@specs/design.md](specs/design.md) のデータ層

**実装内容**:
- `getExperiences()` - 体験談の取得
- `saveExperiences()` - 体験談の保存
- `getConcernSessions()` - 悩み相談セッションの取得
- `saveConcernSession()` - 悩み相談セッションの保存
- `getConsultations()` - AI相談履歴の取得
- `saveConsultation()` - AI相談履歴の保存

**完了条件**:
- [ ] localStorage操作関数が実装されている
- [ ] エラーハンドリングが実装されている
- [ ] TypeScript型チェックが通る

**依存**: 2.1

---

### 2.3 体験談サービスの実装

**タスク**: `lib/services/experienceService.ts` を作成

**参照**: [@specs/design.md](specs/design.md) のビジネスロジック層

**実装内容**:
- `getAllExperiences()` - 全体験談取得
- `getExperienceById(id)` - ID指定取得
- `createExperience(data)` - 体験談作成
- `updateExperience(id, data)` - 体験談更新
- `deleteExperience(id)` - 体験談削除
- `searchExperiences(concern)` - 体験談検索（キーワードマッチング）

**完了条件**:
- [ ] CRUD操作が実装されている
- [ ] 検索ロジックが実装されている
- [ ] UUID生成が正しく動作する

**依存**: 2.1, 2.2

---

### 2.4 Claude APIクライアントの実装

**タスク**: `lib/ai/claude.ts` を作成

**参照**: [@specs/design.md](specs/design.md) のAI機能設計

**実装内容**:
```typescript
import Anthropic from '@anthropic-ai/sdk';

const anthropic = new Anthropic({
  apiKey: process.env.ANTHROPIC_API_KEY,
});

export { anthropic };
```

**完了条件**:
- [ ] Claude APIクライアントが初期化される
- [ ] 環境変数が正しく読み込まれる

**依存**: 2.1

---

### 2.5 プロンプト定義の作成

**タスク**: `lib/ai/prompts.ts` を作成

**参照**: [@specs/design.md](specs/design.md) のAI機能設計

**実装内容**:
- `CONCERN_CLARIFICATION_PROMPT` - 悩み具体化プロンプト
- `createConsultantPrompt(experience)` - AI相談相手プロンプト生成関数

**完了条件**:
- [ ] プロンプトが定義されている
- [ ] 関数が正しくエクスポートされている

**依存**: 2.1

---

## Phase 3: 体験談管理機能（60-90分）

### 3.1 共通UIコンポーネントの作成

**タスク**: 基本的なUIコンポーネントを作成

**実装内容**:
- `components/ui/Button.tsx` - ボタンコンポーネント
- `components/ui/Input.tsx` - 入力欄コンポーネント
- `components/ui/Textarea.tsx` - テキストエリアコンポーネント
- `components/ui/Card.tsx` - カードコンポーネント
- `components/ui/Badge.tsx` - バッジコンポーネント

**完了条件**:
- [ ] すべてのUIコンポーネントが作成されている
- [ ] Tailwind CSSでスタイリングされている
- [ ] TypeScriptの型定義がある

**依存**: 2.1

---

### 3.2 体験談フォームコンポーネントの実装

**タスク**: `components/ExperienceForm.tsx` を作成

**参照**:
- [@specs/design.md](specs/design.md) のコンポーネント設計
- [@specs/requirements.md](specs/requirements.md) のUS-4

**実装内容**:
- タイトル入力欄
- 本文入力欄（Textarea）
- タグ入力・管理
- バリデーション
- 保存・キャンセルボタン

**完了条件**:
- [ ] フォームが表示される
- [ ] 入力値がStateで管理される
- [ ] バリデーションが動作する
- [ ] 保存時にコールバックが呼ばれる

**依存**: 2.1, 3.1

---

### 3.3 体験談管理コンポーネントの実装

**タスク**: `components/ExperienceManagement.tsx` を作成

**参照**:
- [@specs/design.md](specs/design.md) のコンポーネント設計
- [@specs/requirements.md](specs/requirements.md) のUS-4

**実装内容**:
- 体験談一覧表示
- 新規登録ボタン
- 編集ボタン
- 削除ボタン（確認ダイアログ）
- ExperienceFormとの連携

**完了条件**:
- [ ] 体験談一覧が表示される
- [ ] 新規登録・編集・削除が動作する
- [ ] localStorageと連携している

**依存**: 2.3, 3.1, 3.2

---

### 3.4 体験談管理ページの実装

**タスク**: `app/manage/page.tsx` を作成

**参照**: [@specs/requirements.md](specs/requirements.md) のUS-4

**実装内容**:
```typescript
import ExperienceManagement from '@/components/ExperienceManagement';

export default function ManagePage() {
  return (
    <div className="container mx-auto p-4">
      <h1 className="text-3xl font-bold mb-6">体験談管理</h1>
      <ExperienceManagement />
    </div>
  );
}
```

**完了条件**:
- [ ] `/manage` にアクセスできる
- [ ] ExperienceManagementが表示される
- [ ] US-4の受け入れ基準を満たす

**依存**: 3.3

---

### 3.5 ナビゲーションの追加

**タスク**: `app/layout.tsx` にナビゲーションを追加

**実装内容**:
- トップページへのリンク
- 体験談管理ページへのリンク
- 統計ページへのリンク（発展機能）

**完了条件**:
- [ ] ナビゲーションが表示される
- [ ] ページ間の移動ができる

**依存**: 3.4

---

### 3.6 動作確認とコミット

**タスク**: 体験談管理機能の動作確認

**確認内容**:
- [ ] 体験談の新規登録ができる
- [ ] 体験談の編集ができる
- [ ] 体験談の削除ができる
- [ ] localStorageにデータが保存される
- [ ] ページリロード後もデータが保持される

**完了後**:
```bash
git add .
git commit -m "feat: Implement experience management feature"
```

**依存**: 3.1 - 3.5

---

## Phase 4: 悩み相談機能（90-120分）

### 4.1 悩み具体化APIの実装

**タスク**: `app/api/clarify-concern/route.ts` を作成

**参照**: [@specs/design.md](specs/design.md) のAI機能設計

**実装内容**:
- POSTリクエストの受け付け
- Claude APIを使用した悩み具体化
- ストリーミングレスポンス
- エラーハンドリング

**完了条件**:
- [ ] APIエンドポイントが動作する
- [ ] Claude APIと連携している
- [ ] ストリーミングレスポンスが返る

**依存**: 2.4, 2.5

---

### 4.2 悩み対話コンポーネントの実装

**タスク**: `components/ConcernChat.tsx` を作成

**参照**:
- [@specs/design.md](specs/design.md) のコンポーネント設計
- [@specs/requirements.md](specs/requirements.md) のUS-1

**実装内容**:
- メッセージ表示エリア
- 入力欄と送信ボタン
- ストリーミングレスポンスの表示
- 対話履歴の保存
- 具体化完了時のコールバック

**完了条件**:
- [ ] チャットUIが表示される
- [ ] メッセージ送信ができる
- [ ] AIの応答がストリーミングで表示される
- [ ] 具体化完了時にコールバックが呼ばれる

**依存**: 2.1, 3.1, 4.1

---

### 4.3 体験談検索APIの実装

**タスク**: `app/api/search-experiences/route.ts` を作成

**参照**: [@specs/design.md](specs/design.md) のAI機能設計

**実装内容**:
- POSTリクエストの受け付け
- ClarifiedConcernに基づく体験談検索
- スコアリング・ソート
- JSON レスポンス

**完了条件**:
- [ ] APIエンドポイントが動作する
- [ ] 検索ロジックが正しく動作する
- [ ] スコア順にソートされた体験談が返る

**依存**: 2.3

---

### 4.4 体験談リストコンポーネントの実装

**タスク**: `components/ExperienceList.tsx` を作成

**参照**:
- [@specs/design.md](specs/design.md) のコンポーネント設計
- [@specs/requirements.md](specs/requirements.md) のUS-2

**実装内容**:
- 体験談リストの表示
- 選択状態の管理
- ソート機能
- 空状態の表示

**完了条件**:
- [ ] 体験談リストが表示される
- [ ] 体験談の選択ができる
- [ ] 選択状態がハイライトされる

**依存**: 2.1, 3.1

---

### 4.5 体験談詳細コンポーネントの実装

**タスク**: `components/ExperienceDetail.tsx` を作成

**参照**:
- [@specs/design.md](specs/design.md) のコンポーネント設計
- [@specs/requirements.md](specs/requirements.md) のUS-2

**実装内容**:
- 体験談の詳細表示
- タグの表示
- 「AI相談を始める」ボタン

**完了条件**:
- [ ] 体験談詳細が表示される
- [ ] ボタンクリック時にコールバックが呼ばれる

**依存**: 2.1, 3.1

---

### 4.6 トップページの実装

**タスク**: `app/page.tsx` を実装

**参照**: [@specs/requirements.md](specs/requirements.md) のUS-1, US-2

**実装内容**:
```typescript
// 状態管理
// 1. 悩み入力・具体化フェーズ
// 2. 体験談選択フェーズ
// 3. AI相談フェーズ

// ConcernChat → ExperienceList/ExperienceDetail → ConsultantChat
```

**完了条件**:
- [ ] 3つのフェーズが正しく切り替わる
- [ ] US-1, US-2の受け入れ基準を満たす

**依存**: 4.2, 4.3, 4.4, 4.5

---

### 4.7 動作確認とコミット

**タスク**: 悩み相談機能の動作確認

**確認内容**:
- [ ] 悩みを入力できる
- [ ] AIとの対話で悩みが具体化される
- [ ] 体験談が検索・表示される
- [ ] 体験談を選択できる

**完了後**:
```bash
git add .
git commit -m "feat: Implement concern consultation and experience search"
```

**依存**: 4.1 - 4.6

---

## Phase 5: AI相談機能（60-90分）

### 5.1 AI相談APIの実装

**タスク**: `app/api/consult/route.ts` を作成

**参照**: [@specs/design.md](specs/design.md) のAI機能設計

**実装内容**:
- POSTリクエストの受け付け
- 体験談ベースのプロンプト生成
- Claude APIを使用したAI相談
- ストリーミングレスポンス

**完了条件**:
- [ ] APIエンドポイントが動作する
- [ ] 体験談の内容を踏まえた応答が返る
- [ ] ストリーミングレスポンスが返る

**依存**: 2.4, 2.5

---

### 5.2 AI相談チャットコンポーネントの実装

**タスク**: `components/ConsultantChat.tsx` を作成

**参照**:
- [@specs/design.md](specs/design.md) のコンポーネント設計
- [@specs/requirements.md](specs/requirements.md) のUS-3

**実装内容**:
- チャットUI
- メッセージ送信
- ストリーミングレスポンス表示
- チャット履歴の保存
- 戻るボタン

**完了条件**:
- [ ] AI相談チャットが表示される
- [ ] メッセージ送信ができる
- [ ] AI応答がストリーミングで表示される
- [ ] チャット履歴がlocalStorageに保存される

**依存**: 2.1, 3.1, 5.1

---

### 5.3 相談サービスの実装

**タスク**: `lib/services/consultationService.ts` を作成

**実装内容**:
- `saveConsultation()` - 相談セッション保存
- `getConsultationHistory()` - 履歴取得
- `updateConsultation()` - 更新

**完了条件**:
- [ ] 相談セッションがlocalStorageに保存される
- [ ] 履歴が取得できる

**依存**: 2.1, 2.2

---

### 5.4 トップページへのAI相談機能統合

**タスク**: `app/page.tsx` にConsultantChatを統合

**実装内容**:
- フェーズ3（AI相談）の実装
- ExperienceDetailから ConsultantChatへの遷移
- 戻るボタンの実装

**完了条件**:
- [ ] 体験談選択後にAI相談が開始できる
- [ ] US-3の受け入れ基準を満たす

**依存**: 5.2, 5.3

---

### 5.5 動作確認とコミット

**タスク**: AI相談機能の動作確認

**確認内容**:
- [ ] 体験談をベースにしたAI相談相手が生成される
- [ ] チャットができる
- [ ] 体験談の内容を踏まえた応答がある
- [ ] チャット履歴が保存される

**完了後**:
```bash
git add .
git commit -m "feat: Implement AI consultation chat feature"
```

**依存**: 5.1 - 5.4

---

## Phase 6: UI/UX改善（45-60分）

### 6.1 レスポンシブデザインの実装

**タスク**: すべてのコンポーネントをレスポンシブ対応

**参照**: [@specs/design.md](specs/design.md) のレスポンシブデザイン

**実装内容**:
- モバイル（640px以下）: 1カラム
- タブレット（768px以上）: 2カラム
- PC（1024px以上）: 3カラム（適用可能な場合）

**完了条件**:
- [ ] すべてのページがモバイルで正しく表示される
- [ ] タブレット・PCでも適切にレイアウトされる

**依存**: Phase 3, 4, 5の完了

---

### 6.2 カラーパレットの適用

**タスク**: Tailwind CSS設定をカスタマイズ

**参照**: [@specs/design.md](specs/design.md) のカラーパレット

**実装内容**:
`tailwind.config.js` にカスタムカラーを追加

**完了条件**:
- [ ] カスタムカラーが定義される
- [ ] すべてのコンポーネントで統一されたカラーが使用される

**依存**: Phase 3, 4, 5の完了

---

### 6.3 ローディング状態の改善

**タスク**: ローディングインジケーターの追加

**実装内容**:
- API呼び出し中のスピナー表示
- ストリーミング中のアニメーション
- スケルトンスクリーン（オプション）

**完了条件**:
- [ ] ローディング状態が視覚的にわかりやすい
- [ ] ユーザー体験が向上する

**依存**: Phase 4, 5の完了

---

### 6.4 エラーハンドリングの改善

**タスク**: エラーメッセージの表示

**実装内容**:
- API エラー時のトースト通知
- フォームバリデーションエラーの表示
- 体験談が見つからない場合のメッセージ

**完了条件**:
- [ ] エラー時に適切なメッセージが表示される
- [ ] ユーザーが次の行動を取りやすい

**依存**: Phase 3, 4, 5の完了

---

### 6.5 アクセシビリティの改善

**タスク**: アクセシビリティの向上

**実装内容**:
- セマンティックHTMLの使用
- aria-label の追加
- キーボードナビゲーション対応

**完了条件**:
- [ ] 基本的なアクセシビリティ基準を満たす

**依存**: Phase 3, 4, 5の完了

---

### 6.6 動作確認とコミット

**タスク**: UI/UX改善の確認

**確認内容**:
- [ ] レスポンシブデザインが動作する
- [ ] カラーパレットが統一されている
- [ ] ローディング・エラー表示が適切

**完了後**:
```bash
git add .
git commit -m "style: Improve UI/UX with responsive design and better error handling"
```

**依存**: 6.1 - 6.5

---

## Phase 7: テスト・デプロイ（20-30分）

### 7.1 最終動作確認

**タスク**: 全機能の動作確認

**確認内容**:
- [ ] US-1: 悩みの具体化・言語化が動作する
- [ ] US-2: 体験談の提示が動作する
- [ ] US-3: AI相談相手とのチャットが動作する
- [ ] US-4: 体験談の管理が動作する
- [ ] すべての必須機能が正常に動作する

**依存**: Phase 1 - 6の完了

---

### 7.2 ビルドテスト

**タスク**: 本番ビルドの確認

```bash
npm run build
npm run start
```

**完了条件**:
- [ ] ビルドエラーがない
- [ ] 本番モードで動作する

**依存**: 7.1

---

### 7.3 環境変数の確認

**タスク**: デプロイ前の環境変数確認

**確認内容**:
- [ ] `.env.local` が `.gitignore` に含まれている
- [ ] APIキーが正しく設定されている
- [ ] デプロイ先（Vercel）での環境変数設定方法を確認

**依存**: 7.2

---

### 7.4 Vercelへのデプロイ

**タスク**: Vercelにデプロイ

**手順**:
1. GitHubリポジトリにpush
2. Vercelでプロジェクトをインポート
3. 環境変数を設定（`ANTHROPIC_API_KEY`）
4. デプロイ実行

**完了条件**:
- [ ] Vercelにデプロイされる
- [ ] 公開URLで動作確認ができる
- [ ] 環境変数が正しく動作する

**依存**: 7.3

---

### 7.5 本番環境での動作確認

**タスク**: デプロイされたアプリの動作確認

**確認内容**:
- [ ] すべての機能が本番環境で動作する
- [ ] API呼び出しが成功する
- [ ] レスポンシブデザインが動作する

**依存**: 7.4

---

### 7.6 最終コミットとドキュメント更新

**タスク**: 最終コミットとREADME更新

**実装内容**:
- README.mdの更新（プロジェクト概要、セットアップ方法、デプロイURL）
- CLAUDE.mdの開発ログ更新

**完了後**:
```bash
git add .
git commit -m "docs: Update README and development log"
git push
```

**完了条件**:
- [ ] READMEが更新される
- [ ] デプロイURLが記載される
- [ ] セットアップ手順が明記される

**依存**: 7.5

---

## ✅ 全体の完了条件

- [ ] すべてのPhaseが完了している
- [ ] [@specs/requirements.md](specs/requirements.md) のすべての必須ユーザーストーリーの受け入れ基準を満たす
- [ ] 悩みの具体化から体験談提示、AI相談までの一連のフローが動作する
- [ ] 体験談の登録・管理機能が動作する
- [ ] ローカルで正常に動作する
- [ ] Vercelにデプロイされている

---

## 🔄 発展機能（時間があれば）

### US-5: 体験談の活用状況分析

**Phase 8: 統計機能の実装**

#### 8.1 統計サービスの実装
- `lib/services/statsService.ts` を作成
- 閲覧数・使用回数の集計
- カテゴリー分析
- キーワード頻度分析

#### 8.2 統計ダッシュボードコンポーネント
- `components/StatsDashboard.tsx` を作成
- グラフ表示（Chart.js または Recharts）
- 期間フィルター

#### 8.3 統計ページの実装
- `app/stats/page.tsx` を作成

#### 8.4 グラフライブラリのインストール
```bash
npm install recharts
```

---

## 📝 実装時の注意点

### セキュリティ
- API Keyは絶対にコードに直接書かない
- ユーザー入力は必ずサニタイズ
- XSS対策を意識

### パフォーマンス
- ストリーミングレスポンスを活用
- 不要な再レンダリングを防ぐ（React.memo, useCallback）
- localStorage のデータサイズに注意

### コード品質
- TypeScriptの型定義を活用
- コンポーネントは単一責任の原則に従う
- 再利用可能なコンポーネントを作成

---

**作成日**: 2025-12-07
