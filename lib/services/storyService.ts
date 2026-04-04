import { Story, ClarifiedConcern, ScoredStory, Chapter } from '@/types';
import storiesData from '@/data/stories.json';

const stories: Story[] = storiesData as Story[];

export function getAllStories(): Story[] {
  return stories;
}

export function getStoryById(id: number): Story | undefined {
  return stories.find(s => s.id === id);
}

export function getStoriesByChapter(chapter: Chapter): Story[] {
  return stories.filter(s => s.chapter === chapter);
}

export function matchStories(concern: ClarifiedConcern): ScoredStory[] {
  const keywords = concern.keywords.map(k => k.toLowerCase());

  return stories
    .map(story => {
      let score = 0;

      // キャリアタイプマッチング（最優先）
      if (concern.careerType && story.chapter === concern.careerType) {
        score += 10;
      }

      // キーワードマッチング
      keywords.forEach(keyword => {
        // タイトル
        if (story.title.toLowerCase().includes(keyword)) score += 5;
        // キャリア概要
        if (story.career.summary.toLowerCase().includes(keyword)) score += 3;
        // モチベーショングラフ
        if (story.motivationGraph.toLowerCase().includes(keyword)) score += 2;
        // メッセージ
        if (story.message.toLowerCase().includes(keyword)) score += 2;
        // 業種
        if (story.career.industries.some(i => i.toLowerCase().includes(keyword))) score += 4;
        // 職種
        if (story.career.occupations.some(o => o.toLowerCase().includes(keyword))) score += 4;
        // 今後のキャリア
        if (story.career.futureCareer.toLowerCase().includes(keyword)) score += 2;
      });

      return { story, score };
    })
    .filter(item => item.score > 0)
    .sort((a, b) => b.score - a.score);
}
