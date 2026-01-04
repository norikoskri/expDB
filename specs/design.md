# 設計書

**プロジェクト名**: sodan
**作成日**: 2025-12-07

---

## 🛠️ 技術スタック

### フロントエンド
- **フレームワーク**: Next.js 14 (App Router)
- **言語**: TypeScript
- **スタイリング**: Tailwind CSS
- **UIコンポーネント**: React 18

### AI機能
- **API**: Claude API (Anthropic)
- **SDK**: @anthropic-ai/sdk
- **機能**: ストリーミング対応、システムプロンプト制御

### データ管理
- **ローカルストレージ**: localStorage
  - 体験談データベース
  - チャット履歴
  - セッション情報
  - 統計データ

### デプロイ
- **ホスティング**: Vercel
- **環境変数**: Vercel Environment Variables

---

## 🏗️ システムアーキテクチャ

```
┌─────────────────────────────────────────────────────┐
│                   ユーザー画面                        │
├─────────────────────────────────────────────────────┤
│                                                     │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────┐ │
│  │ 悩み相談画面  │  │ 体験談管理画面│  │統計画面  │ │
│  │              │  │              │  │          │ │
│  │ - 悩み入力   │  │ - 登録       │  │- ダッシュ │ │
│  │ - AI対話     │  │ - 編集       │  │  ボード  │ │
│  │ - 体験談表示 │  │ - 削除       │  │- グラフ  │ │
│  │ - AI相談     │  │ - 一覧       │  │          │ │
│  └──────────────┘  └──────────────┘  └──────────┘ │
│                                                     │
├─────────────────────────────────────────────────────┤
│                  コンポーネント層                      │
├─────────────────────────────────────────────────────┤
│                                                     │
│  ┌──────────────────────────────────────────────┐  │
│  │ React Components                             │  │
│  │ - ConcernChat (悩み対話)                      │  │
│  │ - ExperienceList (体験談リスト)               │  │
│  │ - ExperienceDetail (体験談詳細)               │  │
│  │ - ConsultantChat (AI相談チャット)            │  │
│  │ - ExperienceForm (体験談フォーム)             │  │
│  │ - StatsDashboard (統計ダッシュボード)         │  │
│  └──────────────────────────────────────────────┘  │
│                                                     │
├─────────────────────────────────────────────────────┤
│                   ビジネスロジック層                    │
├─────────────────────────────────────────────────────┤
│                                                     │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────┐ │
│  │ AI Service   │  │ Experience   │  │ Stats    │ │
│  │              │  │ Service      │  │ Service  │ │
│  │ - 悩み具体化 │  │ - CRUD操作   │  │ - 集計   │ │
│  │ - 体験談検索 │  │ - 検索       │  │ - 分析   │ │
│  │ - AI相談     │  │ - マッチング │  │          │ │
│  └──────────────┘  └──────────────┘  └──────────┘ │
│                                                     │
├─────────────────────────────────────────────────────┤
│                    データ層                           │
├─────────────────────────────────────────────────────┤
│                                                     │
│  ┌──────────────────────────────────────────────┐  │
│  │ localStorage                                 │  │
│  │ - experiences (体験談)                        │  │
│  │ - concernSessions (悩み相談セッション)        │  │
│  │ - consultations (AI相談履歴)                 │  │
│  │ - stats (統計データ)                          │  │
│  └──────────────────────────────────────────────┘  │
│                                                     │
└─────────────────────────────────────────────────────┘

           ↓ API呼び出し

┌─────────────────────────────────────────────────────┐
│              外部サービス (Claude API)                 │
└─────────────────────────────────────────────────────┘
```

---

## 📦 コンポーネント設計

### Component: ConcernChat

**責務**: 悩みの具体化対話を管理

**Props**:
```typescript
type ConcernChatProps = {
  onConcernClarified: (clarifiedConcern: ClarifiedConcern) => void;
};
```

**State**:
```typescript
const [messages, setMessages] = useState<Message[]>([]);
const [input, setInput] = useState<string>('');
const [isLoading, setIsLoading] = useState<boolean>(false);
const [sessionId, setSessionId] = useState<string>('');
```

**イベント**:
- ユーザーメッセージ送信
- AIレスポンス受信（ストリーミング）
- 悩みの具体化完了

---

### Component: ExperienceList

**責務**: 体験談リストの表示と選択

**Props**:
```typescript
type ExperienceListProps = {
  experiences: Experience[];
  onSelect: (experience: Experience) => void;
  selectedId?: string;
};
```

**State**:
```typescript
const [sortBy, setSortBy] = useState<'relevance' | 'date'>('relevance');
```

**イベント**:
- 体験談選択
- ソート順変更

---

### Component: ExperienceDetail

**責務**: 体験談の詳細表示

**Props**:
```typescript
type ExperienceDetailProps = {
  experience: Experience;
  onStartConsultation: (experience: Experience) => void;
};
```

**イベント**:
- AI相談開始ボタンクリック

---

### Component: ConsultantChat

**責務**: 体験談ベースのAI相談チャット

**Props**:
```typescript
type ConsultantChatProps = {
  experience: Experience;
  clarifiedConcern: ClarifiedConcern;
  onBack: () => void;
};
```

**State**:
```typescript
const [messages, setMessages] = useState<ChatMessage[]>([]);
const [input, setInput] = useState<string>('');
const [isStreaming, setIsStreaming] = useState<boolean>(false);
```

**イベント**:
- メッセージ送信
- ストリーミングレスポンス受信
- セッション保存

---

### Component: ExperienceForm

**責務**: 体験談の登録・編集フォーム

**Props**:
```typescript
type ExperienceFormProps = {
  experience?: Experience; // 編集時のみ
  onSave: (experience: Experience) => void;
  onCancel: () => void;
};
```

**State**:
```typescript
const [title, setTitle] = useState<string>('');
const [content, setContent] = useState<string>('');
const [tags, setTags] = useState<string[]>([]);
const [errors, setErrors] = useState<Record<string, string>>({});
```

**イベント**:
- フォーム送信
- バリデーション
- タグ追加・削除

---

### Component: ExperienceManagement

**責務**: 体験談一覧の管理（CRUD）

**State**:
```typescript
const [experiences, setExperiences] = useState<Experience[]>([]);
const [isFormOpen, setIsFormOpen] = useState<boolean>(false);
const [editingExperience, setEditingExperience] = useState<Experience | null>(null);
```

**イベント**:
- 新規登録ボタンクリック
- 編集ボタンクリック
- 削除ボタンクリック（確認ダイアログ）
- 保存完了

---

### Component: StatsDashboard

**責務**: 統計情報の表示（発展機能）

**Props**:
```typescript
type StatsDashboardProps = {
  experiences: Experience[];
  consultations: Consultation[];
};
```

**State**:
```typescript
const [dateRange, setDateRange] = useState<DateRange>({ start: null, end: null });
```

**表示内容**:
- 体験談ごとの閲覧数・使用回数
- 悩みのカテゴリー分布
- 頻出キーワード
- 時系列グラフ

---

## 📊 データモデル

### Experience (体験談)

```typescript
type Experience = {
  id: string; // UUID
  title: string;
  content: string; // 本文（Markdown対応）
  tags: string[]; // タグ/カテゴリー
  createdAt: number; // timestamp
  updatedAt: number; // timestamp
  viewCount: number; // 閲覧回数
  useCount: number; // AI相談で使用された回数
};
```

---

### ClarifiedConcern (具体化された悩み)

```typescript
type ClarifiedConcern = {
  id: string; // UUID
  originalInput: string; // 最初の入力
  clarifiedText: string; // 具体化された悩み
  keywords: string[]; // 抽出されたキーワード
  category?: string; // カテゴリー（任意）
  conversationHistory: Message[]; // 対話履歴
  createdAt: number;
};
```

---

### Message (対話メッセージ)

```typescript
type Message = {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: number;
};
```

---

### Consultation (AI相談セッション)

```typescript
type Consultation = {
  id: string; // UUID
  concernId: string; // 関連する悩みID
  experienceId: string; // 使用した体験談ID
  messages: ChatMessage[];
  createdAt: number;
  updatedAt: number;
};
```

---

### ChatMessage (チャットメッセージ)

```typescript
type ChatMessage = {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: number;
};
```

---

### Stats (統計データ)

```typescript
type Stats = {
  totalExperiences: number;
  totalConsultations: number;
  categoryCounts: Record<string, number>;
  keywordFrequency: Record<string, number>;
  experienceStats: {
    experienceId: string;
    viewCount: number;
    useCount: number;
  }[];
};
```

---

## 🎨 UI/UXデザイン

### カラーパレット

```css
:root {
  /* Primary - 安心感のある青緑系 */
  --primary-50: #f0fdfa;
  --primary-100: #ccfbf1;
  --primary-500: #14b8a6;
  --primary-600: #0d9488;
  --primary-700: #0f766e;

  /* Neutral - グレースケール */
  --neutral-50: #fafafa;
  --neutral-100: #f5f5f5;
  --neutral-200: #e5e5e5;
  --neutral-600: #525252;
  --neutral-800: #262626;
  --neutral-900: #171717;

  /* Success */
  --success-500: #22c55e;

  /* Warning */
  --warning-500: #f59e0b;

  /* Error */
  --error-500: #ef4444;
}
```

### タイポグラフィ

```css
/* フォントファミリー */
font-family:
  -apple-system, BlinkMacSystemFont,
  "Segoe UI", "Noto Sans JP", sans-serif;

/* サイズ */
--text-xs: 0.75rem;   /* 12px */
--text-sm: 0.875rem;  /* 14px */
--text-base: 1rem;    /* 16px */
--text-lg: 1.125rem;  /* 18px */
--text-xl: 1.25rem;   /* 20px */
--text-2xl: 1.5rem;   /* 24px */
--text-3xl: 1.875rem; /* 30px */
```

### レスポンシブデザイン

```css
/* ブレークポイント */
--breakpoint-sm: 640px;  /* スマートフォン */
--breakpoint-md: 768px;  /* タブレット */
--breakpoint-lg: 1024px; /* PC */
--breakpoint-xl: 1280px; /* 大画面 */
```

**レイアウト方針**:
- モバイルファースト設計
- 768px以下: 1カラム（縦積み）
- 768px以上: 2カラム（サイドバー + メインコンテンツ）
- 1024px以上: 3カラム（体験談リスト + 詳細 + チャット）

---

## 🔄 主要フロー設計

### フロー1: 悩み相談 → 体験談提示 → AI相談

```
1. ユーザーが悩みを入力
   ↓
2. ConcernChatコンポーネントでAIと対話
   ↓
3. AIが質問を繰り返し、悩みを具体化
   ↓
4. 具体化完了 → ClarifiedConcernを生成
   ↓
5. ExperienceServiceで類似体験談を検索
   ↓
6. ExperienceListで体験談を表示
   ↓
7. ユーザーが体験談を選択
   ↓
8. ExperienceDetailで詳細表示
   ↓
9. 「AI相談を始める」ボタンクリック
   ↓
10. ConsultantChatでAI相談開始
    ↓
11. 体験談をシステムプロンプトに含めてClaude APIを呼び出し
    ↓
12. ユーザーとAI相談相手が対話
    ↓
13. セッションをlocalStorageに保存
```

---

### フロー2: 体験談管理

```
1. 管理画面にアクセス
   ↓
2. ExperienceManagementで体験談一覧を表示
   ↓
3a. 新規登録の場合
    → ExperienceFormを開く
    → 入力・バリデーション
    → 保存 → localStorageに追加

3b. 編集の場合
    → ExperienceFormに既存データをセット
    → 編集・バリデーション
    → 保存 → localStorageを更新

3c. 削除の場合
    → 確認ダイアログ表示
    → 削除 → localStorageから削除
```

---

## 🤖 AI機能設計

### 1. 悩みの具体化AIプロンプト

```typescript
const CONCERN_CLARIFICATION_PROMPT = `
あなたは悩みを抱える人の話を聞き、悩みを具体化するカウンセラーです。

# 役割
- 共感的に話を聞く
- 適切な質問を通じて悩みの詳細を引き出す
- 5-7回の質問で悩みを具体化する

# 質問の方針
1. 悩みの背景・状況を聞く
2. 具体的なエピソードを聞く
3. 感情や影響を聞く
4. 理想の状態を聞く
5. これまでの試行を聞く

# 出力フォーマット
最後に「具体化された悩み」として、1-2段落でまとめてください。
`;
```

---

### 2. 体験談検索ロジック

```typescript
// キーワードマッチングベースの簡易検索
function searchExperiences(
  concern: ClarifiedConcern,
  experiences: Experience[]
): Experience[] {
  const keywords = concern.keywords.map(k => k.toLowerCase());

  return experiences
    .map(exp => {
      // タイトル・本文・タグとのマッチング度を計算
      let score = 0;

      keywords.forEach(keyword => {
        if (exp.title.toLowerCase().includes(keyword)) score += 3;
        if (exp.content.toLowerCase().includes(keyword)) score += 2;
        if (exp.tags.some(tag => tag.toLowerCase().includes(keyword))) score += 2;
      });

      return { experience: exp, score };
    })
    .filter(item => item.score > 0)
    .sort((a, b) => b.score - a.score)
    .map(item => item.experience);
}
```

---

### 3. AI相談相手のプロンプト

```typescript
function createConsultantPrompt(experience: Experience): string {
  return `
あなたは以下の体験をした経験者として、相談者の悩みに共感的にアドバイスします。

# あなたの体験
タイトル: ${experience.title}

${experience.content}

# 役割
- 上記の体験をした本人として振る舞う
- 共感的で温かい口調で話す
- 具体的なアドバイスや気づきを提供する
- 相談者の気持ちに寄り添う

# 注意
- 体験談の内容と矛盾しないようにする
- 説教的にならず、対等な立場で話す
`;
}
```

---

## 🗂️ ディレクトリ構成

```
sodan/
├── app/
│   ├── page.tsx                    # トップページ（悩み相談）
│   ├── layout.tsx                  # ルートレイアウト
│   ├── manage/
│   │   └── page.tsx                # 体験談管理ページ
│   ├── stats/
│   │   └── page.tsx                # 統計ページ（発展機能）
│   └── api/
│       ├── clarify-concern/
│       │   └── route.ts            # 悩み具体化API
│       ├── search-experiences/
│       │   └── route.ts            # 体験談検索API
│       └── consult/
│           └── route.ts            # AI相談API
│
├── components/
│   ├── ConcernChat.tsx             # 悩み対話コンポーネント
│   ├── ExperienceList.tsx          # 体験談リストコンポーネント
│   ├── ExperienceDetail.tsx        # 体験談詳細コンポーネント
│   ├── ConsultantChat.tsx          # AI相談チャットコンポーネント
│   ├── ExperienceForm.tsx          # 体験談フォームコンポーネント
│   ├── ExperienceManagement.tsx    # 体験談管理コンポーネント
│   ├── StatsDashboard.tsx          # 統計ダッシュボードコンポーネント
│   └── ui/
│       ├── Button.tsx              # 共通ボタン
│       ├── Input.tsx               # 共通入力欄
│       ├── Card.tsx                # 共通カード
│       └── Badge.tsx               # 共通バッジ
│
├── lib/
│   ├── ai/
│   │   ├── claude.ts               # Claude API クライアント
│   │   ├── prompts.ts              # プロンプト定義
│   │   └── streaming.ts            # ストリーミング処理
│   ├── services/
│   │   ├── experienceService.ts    # 体験談サービス
│   │   ├── concernService.ts       # 悩みサービス
│   │   ├── consultationService.ts  # 相談サービス
│   │   └── statsService.ts         # 統計サービス
│   └── storage/
│       └── localStorage.ts         # localStorage操作
│
├── types/
│   └── index.ts                    # 型定義
│
├── .env.local                      # 環境変数（ローカル）
├── .gitignore
├── next.config.js
├── package.json
├── tailwind.config.js
└── tsconfig.json
```

---

## 🔒 セキュリティ設計

### API Key管理

```bash
# .env.local
ANTHROPIC_API_KEY=sk-ant-xxxxx
```

**重要**: `.env.local` は `.gitignore` に含める

---

### XSS対策

- ユーザー入力は全てエスケープ
- Reactの自動エスケープ機能を活用
- `dangerouslySetInnerHTML` は使用しない（Markdown表示時は sanitize）

---

### データサニタイゼーション

```typescript
function sanitizeInput(input: string): string {
  return input
    .trim()
    .replace(/[<>]/g, '') // HTMLタグ除去
    .slice(0, 5000); // 最大文字数制限
}
```

---

## 📈 パフォーマンス最適化

### ストリーミング対応

Claude APIのストリーミングを活用し、AI応答を逐次表示

```typescript
// ストリーミング処理例
async function* streamClaude(prompt: string) {
  const stream = await anthropic.messages.stream({
    model: 'claude-3-5-sonnet-20241022',
    max_tokens: 1024,
    messages: [{ role: 'user', content: prompt }],
  });

  for await (const event of stream) {
    if (event.type === 'content_block_delta') {
      yield event.delta.text;
    }
  }
}
```

---

### localStorage最適化

- データはJSON形式で保存
- 大量データは分割保存
- 定期的な古いデータの削除

---

## 🧪 テスト方針

### 単体テスト
- サービス層のロジック（検索、統計計算等）
- ユーティリティ関数

### 結合テスト
- API Route のテスト
- localStorage との連携テスト

### E2Eテスト（時間があれば）
- 悩み相談から体験談提示までのフロー
- 体験談管理のCRUD操作

---

**作成日**: 2025-12-07
