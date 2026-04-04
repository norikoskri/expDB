// --- キャリアストーリー ---

export type Chapter =
  | "社内キャリア"
  | "転職"
  | "起業・副業・フリーランス"
  | "パートナー転勤"
  | "男性のキャリア"
  | "多様な職業と子育て";

export type StoryProfile = {
  name: string;
  familyStructure: string;
  region: string;
  partnershipScore: string;
  childcareSupport: string;
  subtitle?: string;
};

export type StoryCareer = {
  industries: string[];
  occupations: string[];
  qualifications: string[];
  jobChangeCount: string;
  futureCareer: string;
  summary: string;
};

export type StoryLifestyle = {
  personality: string;
  favoriteWords: string;
  hobbies: string;
  parentingGoal: string;
};

export type Story = {
  id: number;
  title: string;
  chapter: Chapter;
  profile: StoryProfile;
  career: StoryCareer;
  motivationGraph: string;
  message: string;
  lifestyle: StoryLifestyle;
};

export type ScoredStory = {
  story: Story;
  score: number;
};

// --- 悩み具体化 ---

export type ClarifiedConcern = {
  originalInput: string;
  clarifiedText: string;
  keywords: string[];
  careerType?: Chapter;
  conversationHistory: Message[];
};

// --- メッセージ ---

export type Message = {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: number;
};
