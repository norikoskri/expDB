# 設計書

**プロジェクト名**: キャリア壁打ちアプリ
**作成日**: 2026-04-03（旧sodan仕様から書き直し）

---

## 技術スタック

### フロントエンド

- **フレームワーク**: Next.js 16 (App Router)
- **言語**: TypeScript
- **スタイリング**: Tailwind CSS
- **UIコンポーネント**: React 19

### AI機能

- **API**: Claude API (Anthropic)
- **SDK**: @anthropic-ai/sdk
- **機能**: ストリーミング対応、システムプロンプト制御

### データ管理

- **キャリア図鑑データ**: JSONファイル（`data/stories.json`）
- **チャット履歴**: localStorage（セッション内のみ）

### デプロイ

- **ホスティング**: Vercel
- **環境変数**: Vercel Environment Variables

---

## システムアーキテクチャ

```
┌─────────────────────────────────────────────┐
│                 ユーザー画面                    │
├─────────────────────────────────────────────┤
│                                             │
│  ┌─────────────────┐  ┌─────────────────┐  │
│  │  悩み壁打ち画面   │  │ ストーリー閲覧   │  │
│  │                 │  │                 │  │
│  │ - 悩み入力      │  │ - 一覧表示      │  │
│  │ - AI対話        │  │ - 詳細表示      │  │
│  │ - ストーリー提示 │  │ - フィルタ      │  │
│  │ - AI壁打ち      │  │                 │  │
│  └─────────────────┘  └─────────────────┘  │
│                                             │
├─────────────────────────────────────────────┤
│               コンポーネント層                  │
├─────────────────────────────────────────────┤
│                                             │
│  - ConcernChat（悩み対話）                    │
│  - StoryList（ストーリーリスト）               │
│  - StoryDetail（ストーリー詳細）              │
│  - CoachChat（AI壁打ちチャット）              │
│  - ui/（共通UIコンポーネント）                 │
│                                             │
├─────────────────────────────────────────────┤
│              ビジネスロジック層                  │
├─────────────────────────────────────────────┤
│                                             │
│  - AI Service（悩み具体化・壁打ち）            │
│  - Story Service（検索・マッチング）           │
│                                             │
├─────────────────────────────────────────────┤
│                 データ層                      │
├─────────────────────────────────────────────┤
│                                             │
│  - data/stories.json（キャリア図鑑40人）      │
│  - localStorage（チャット履歴）               │
│                                             │
└─────────────────────────────────────────────┘

           ↓ API呼び出し

┌─────────────────────────────────────────────┐
│           外部サービス (Claude API)             │
└─────────────────────────────────────────────┘
```

---

## データモデル

### Story（キャリアストーリー）

```typescript
type Story = {
  id: number;                    // 番号（01-40）
  title: string;                 // 見出しタイトル
  chapter: Chapter;              // 所属する章
  profile: StoryProfile;         // 基本情報
  career: StoryCareer;           // キャリア情報
  motivationGraph: string;       // モチベーショングラフ（テキスト）
  message: string;               // 読者へのメッセージ
  lifestyle: StoryLifestyle;     // 価値観・ライフスタイル
};

type Chapter =
  | "社内キャリア"
  | "転職"
  | "起業・副業・フリーランス"
  | "パートナー転勤"
  | "男性のキャリア"
  | "多様な職業と子育て";

type StoryProfile = {
  name: string;                  // 仮名
  familyStructure: string;       // 家族構成
  region: string;                // 地域
  partnershipScore: string;      // パートナーシップ度
  childcareSupport: string;      // 子育て協力者
};

type StoryCareer = {
  industries: string[];          // 経験業種
  occupations: string[];         // 経験職種
  qualifications: string[];      // 資格
  jobChangeCount: string;        // 転職回数
  futureCareer: string;          // 今後のキャリア
  summary: string;               // キャリアの概要テキスト
};

type StoryLifestyle = {
  personality: string;           // 性格
  favoriteWords: string;         // 好きな言葉
  hobbies: string;               // 趣味
  parentingGoal: string;         // 子育てのGoal像
};
```

### ClarifiedConcern（具体化された悩み）

```typescript
type ClarifiedConcern = {
  originalInput: string;         // 最初の入力
  clarifiedText: string;         // 具体化された悩み
  keywords: string[];            // 抽出されたキーワード
  careerType?: Chapter;          // 推定されるキャリアタイプ
  conversationHistory: Message[];
};
```

### Message（対話メッセージ）

```typescript
type Message = {
  id: string;
  role: "user" | "assistant";
  content: string;
  timestamp: number;
};
```

---

## コンポーネント設計

### ConcernChat

**責務**: 悩みの具体化対話（ワーママのキャリア文脈に特化）

**Props**:
```typescript
type ConcernChatProps = {
  onConcernClarified: (concern: ClarifiedConcern) => void;
};
```

**State**: messages, input, isLoading

---

### StoryList

**責務**: マッチしたストーリーのリスト表示

**Props**:
```typescript
type StoryListProps = {
  stories: Story[];
  onSelect: (story: Story) => void;
  selectedId?: number;
};
```

---

### StoryDetail

**責務**: ストーリーの詳細表示

**Props**:
```typescript
type StoryDetailProps = {
  story: Story;
  onStartCoaching: (story: Story) => void;
};
```

---

### CoachChat

**責務**: ストーリーベースのAI壁打ちチャット

**Props**:
```typescript
type CoachChatProps = {
  story: Story;
  clarifiedConcern: ClarifiedConcern;
  onBack: () => void;
};
```

**State**: messages, input, isStreaming

---

## マッチングロジック

キーワードスコアリングに加え、構造化データを活用:

```typescript
function matchStories(
  concern: ClarifiedConcern,
  stories: Story[]
): ScoredStory[] {
  return stories
    .map(story => {
      let score = 0;

      // キーワードマッチング（タイトル・キャリア概要・メッセージ）
      concern.keywords.forEach(keyword => {
        if (story.title.includes(keyword)) score += 5;
        if (story.career.summary.includes(keyword)) score += 3;
        if (story.message.includes(keyword)) score += 2;
        if (story.motivationGraph.includes(keyword)) score += 2;
      });

      // キャリアタイプマッチング
      if (concern.careerType && story.chapter === concern.careerType) {
        score += 10;
      }

      // 業種・職種マッチング
      concern.keywords.forEach(keyword => {
        if (story.career.industries.some(i => i.includes(keyword))) score += 4;
        if (story.career.occupations.some(o => o.includes(keyword))) score += 4;
      });

      return { story, score };
    })
    .filter(item => item.score > 0)
    .sort((a, b) => b.score - a.score);
}
```

---

## AI機能設計

### 1. 悩み具体化プロンプト

```
あなたはキャリアと育児の両立に悩むワーキングマザーの話を聞き、
悩みを具体化するキャリアカウンセラーです。

# 役割
- 共感的に話を聞く
- キャリアと育児の両立に関する質問を通じて悩みを引き出す
- 3-5回の質問で悩みを具体化する

# 質問の方針
1. 今の状況（仕事内容、子どもの年齢、働き方）を聞く
2. 具体的に困っていること・もやもやしていることを聞く
3. 理想の状態を聞く
4. これまで試したこと・考えたことを聞く

# 出力
最後に「具体化された悩み」として1-2段落でまとめ、
検索用のキーワードとキャリアタイプを抽出する。
```

### 2. AI壁打ちプロンプト

```
あなたは以下のキャリアストーリーを持つ経験者として、
相談者の壁打ち相手になります。

# あなたのストーリー
[ストーリーデータを挿入]

# 役割
- 上記のストーリーを経験した本人として振る舞う
- 「壁打ちパートナー」として、考えを引き出す姿勢で対話する
- アドバイスを押し付けず、問いかけや自分の経験の共有を通じて気づきを促す
- 「私の場合は〜」「あなたはどう思いますか？」のように対等に話す

# トーン
- 説教的にならない
- 答えを出すのではなく、考えるきっかけを提供する
- 共感と好奇心を持って話す
```

---

## UI/UXデザイン

### カラーパレット

安心感のある暖色系（育児・キャリア文脈に合う配色）

### レスポンシブデザイン

- モバイル（640px以下）: 1カラム
- タブレット（768px以上）: 2カラム
- PC（1024px以上）: メイン + サイドバー

### メインフロー

```
1. トップページ: 悩みを入力
   ↓
2. ConcernChat: AIとの対話で悩みを具体化（3-5回の質問）
   ↓
3. StoryList: マッチしたストーリーを表示
   ↓
4. StoryDetail: 選択したストーリーの詳細を閲覧
   ↓
5. CoachChat: そのストーリーの人物としてAIが壁打ち
```

---

## ディレクトリ構成（実装後の想定）

```
.
├── app/
│   ├── api/
│   │   ├── clarify-concern/route.ts   # 悩み具体化API
│   │   └── coach/route.ts             # AI壁打ちAPI
│   ├── page.tsx                        # メインページ
│   ├── layout.tsx                      # ルートレイアウト
│   └── globals.css
├── components/
│   ├── ui/                             # 共通UIコンポーネント
│   ├── ConcernChat.tsx
│   ├── StoryList.tsx
│   ├── StoryDetail.tsx
│   └── CoachChat.tsx
├── data/
│   └── stories.json                    # キャリア図鑑40人分
├── lib/
│   ├── ai/
│   │   ├── claude.ts                   # Claude APIクライアント
│   │   └── prompts.ts                  # プロンプト定義
│   └── services/
│       └── storyService.ts             # ストーリー検索・マッチング
├── types/
│   └── index.ts
└── specs/
```

---

**作成日**: 2026-04-03
