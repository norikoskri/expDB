// Experience (体験談)
export type Experience = {
  id: string; // UUID
  title: string;
  content: string; // 本文（Markdown対応）
  tags: string[]; // タグ/カテゴリー
  createdAt: number; // timestamp
  updatedAt: number; // timestamp
  viewCount: number; // 閲覧回数
  useCount: number; // AI相談で使用された回数
};

// ClarifiedConcern (具体化された悩み)
export type ClarifiedConcern = {
  id: string; // UUID
  originalInput: string; // 最初の入力
  clarifiedText: string; // 具体化された悩み
  keywords: string[]; // 抽出されたキーワード
  category?: string; // カテゴリー（任意）
  conversationHistory: Message[]; // 対話履歴
  createdAt: number;
};

// Message (対話メッセージ)
export type Message = {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: number;
};

// Consultation (AI相談セッション)
export type Consultation = {
  id: string; // UUID
  concernId: string; // 関連する悩みID
  experienceId: string; // 使用した体験談ID
  messages: ChatMessage[];
  createdAt: number;
  updatedAt: number;
};

// ChatMessage (チャットメッセージ)
export type ChatMessage = {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: number;
};

// Stats (統計データ)
export type Stats = {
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
