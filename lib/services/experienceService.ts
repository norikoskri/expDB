import { v4 as uuidv4 } from 'uuid';
import { Experience, ClarifiedConcern } from '@/types';
import { getExperiences, saveExperiences } from '@/lib/storage/localStorage';
import {
  getExperiencesFromSupabase,
  isSupabaseEnabled,
  incrementViewCount as incrementViewCountSupabase,
  incrementUseCount as incrementUseCountSupabase
} from '@/lib/storage/supabase';

// 全体験談取得（Supabaseが有効な場合はSupabaseから、そうでない場合はlocalStorageから）
export function getAllExperiences(): Experience[] {
  // 同期版（localStorage用）- Reactコンポーネントから直接呼び出す場合はこちら
  return getExperiences();
}

// 全体験談取得（非同期版 - Supabase対応）
export async function getAllExperiencesAsync(): Promise<Experience[]> {
  if (isSupabaseEnabled()) {
    const supabaseExperiences = await getExperiencesFromSupabase();
    if (supabaseExperiences.length > 0) {
      return supabaseExperiences;
    }
  }
  // Supabaseが無効または空の場合はlocalStorageから取得
  return getExperiences();
}

// ID指定取得
export function getExperienceById(id: string): Experience | null {
  const experiences = getExperiences();
  return experiences.find(exp => exp.id === id) || null;
}

// 体験談作成
export function createExperience(data: Omit<Experience, 'id' | 'createdAt' | 'updatedAt' | 'viewCount' | 'useCount'>): Experience {
  const now = Date.now();
  const newExperience: Experience = {
    id: uuidv4(),
    ...data,
    createdAt: now,
    updatedAt: now,
    viewCount: 0,
    useCount: 0,
  };

  const experiences = getExperiences();
  experiences.push(newExperience);
  saveExperiences(experiences);

  return newExperience;
}

// 体験談更新
export function updateExperience(id: string, data: Partial<Omit<Experience, 'id' | 'createdAt'>>): Experience | null {
  const experiences = getExperiences();
  const index = experiences.findIndex(exp => exp.id === id);

  if (index === -1) return null;

  const updatedExperience: Experience = {
    ...experiences[index],
    ...data,
    updatedAt: Date.now(),
  };

  experiences[index] = updatedExperience;
  saveExperiences(experiences);

  return updatedExperience;
}

// 体験談削除
export function deleteExperience(id: string): boolean {
  const experiences = getExperiences();
  const filteredExperiences = experiences.filter(exp => exp.id !== id);

  if (filteredExperiences.length === experiences.length) {
    return false; // 削除対象が見つからなかった
  }

  saveExperiences(filteredExperiences);
  return true;
}

// 体験談検索（キーワードマッチング + 本文検索）
export function searchExperiences(concern: ClarifiedConcern): Experience[] {
  const experiences = getExperiences();
  return searchExperiencesInternal(experiences, concern);
}

// 体験談検索（非同期版 - Supabase対応）
export async function searchExperiencesAsync(concern: ClarifiedConcern): Promise<Experience[]> {
  const experiences = await getAllExperiencesAsync();
  return searchExperiencesInternal(experiences, concern);
}

// 内部検索ロジック
function searchExperiencesInternal(experiences: Experience[], concern: ClarifiedConcern): Experience[] {
  const keywords = concern.keywords.map(k => k.toLowerCase());
  const concernText = concern.clarifiedText.toLowerCase();

  // 重要キーワードを抽出（日本語対応）
  const importantWords = extractImportantWords(concernText);

  console.log('=== 検索デバッグ ===');
  console.log('悩み本文:', concern.clarifiedText);
  console.log('キーワード:', keywords);
  console.log('抽出された重要ワード:', importantWords);
  console.log('体験談総数:', experiences.length);

  const scoredExperiences = experiences.map(exp => {
    let score = 0;
    const expTitle = exp.title.toLowerCase();
    const expContent = exp.content.toLowerCase();
    const expTags = exp.tags.map(t => t.toLowerCase());

    console.log(`\n体験談: ${exp.title}`);
    console.log('タグ:', expTags);

    // 1. キーワードマッチング
    keywords.forEach(keyword => {
      const titleMatch = expTitle.includes(keyword);
      const contentMatch = expContent.includes(keyword);
      const tagMatch = expTags.some(tag => tag.includes(keyword));

      if (titleMatch) {
        score += 5;
        console.log(`  ✓ キーワード "${keyword}" がタイトルにマッチ (+5点)`);
      }
      if (contentMatch) {
        score += 3;
        console.log(`  ✓ キーワード "${keyword}" が本文にマッチ (+3点)`);
      }
      if (tagMatch) {
        score += 4;
        console.log(`  ✓ キーワード "${keyword}" がタグにマッチ (+4点)`);
      }
    });

    // 2. 悩み本文から抽出した重要ワードでマッチング
    importantWords.forEach(word => {
      const titleMatch = expTitle.includes(word);
      const contentMatch = expContent.includes(word);
      const tagMatch = expTags.some(tag => tag.includes(word));

      if (titleMatch) {
        score += 3;
        console.log(`  ✓ 重要ワード "${word}" がタイトルにマッチ (+3点)`);
      }
      if (contentMatch) {
        score += 2;
        console.log(`  ✓ 重要ワード "${word}" が本文にマッチ (+2点)`);
      }
      if (tagMatch) {
        score += 3;
        console.log(`  ✓ 重要ワード "${word}" がタグにマッチ (+3点)`);
      }
    });

    // 3. タグの完全一致ボーナス
    expTags.forEach(tag => {
      if (keywords.includes(tag)) {
        score += 3;
        console.log(`  ✓ タグ "${tag}" がキーワードに完全一致 (+3点)`);
      }
      if (importantWords.includes(tag)) {
        score += 2;
        console.log(`  ✓ タグ "${tag}" が重要ワードに完全一致 (+2点)`);
      }
    });

    console.log(`  合計スコア: ${score}点`);

    return { experience: exp, score };
  });

  const results = scoredExperiences
    .filter(item => item.score > 0)
    .sort((a, b) => b.score - a.score)
    .map(item => item.experience);

  console.log('スコア詳細:', scoredExperiences.map(s => ({ title: s.experience.title, score: s.score })));
  console.log('検索結果数:', results.length);

  return results;
}

// 日本語テキストから重要な単語を抽出
function extractImportantWords(text: string): string[] {
  // よくある重要キーワード（カテゴリ関連）
  const categoryKeywords = [
    '転職', 'キャリア', 'エンジニア', 'プログラミング', '開発', 'IT',
    '英語', '学習', 'TOEIC', '語学', '勉強',
    '上司', '人間関係', '職場', 'コミュニケーション',
    '副業', '起業', 'フリーランス',
    'メンタル', 'ストレス', '休職', 'セルフケア',
    '未経験', '初心者', 'スキル', '習慣', '成長',
  ];

  const words: string[] = [];

  // カテゴリキーワードとマッチするものを抽出
  categoryKeywords.forEach(keyword => {
    if (text.includes(keyword)) {
      words.push(keyword);
    }
  });

  return [...new Set(words)]; // 重複を除去
}

// 閲覧数を増やす
export function incrementViewCount(id: string): void {
  // Supabaseが有効な場合は非同期で更新
  if (isSupabaseEnabled()) {
    incrementViewCountSupabase(id);
  }
  // localStorageも同時に更新（ローカルキャッシュとして）
  const experience = getExperienceById(id);
  if (experience) {
    updateExperience(id, { viewCount: experience.viewCount + 1 });
  }
}

// 使用回数を増やす
export function incrementUseCount(id: string): void {
  // Supabaseが有効な場合は非同期で更新
  if (isSupabaseEnabled()) {
    incrementUseCountSupabase(id);
  }
  // localStorageも同時に更新（ローカルキャッシュとして）
  const experience = getExperienceById(id);
  if (experience) {
    updateExperience(id, { useCount: experience.useCount + 1 });
  }
}
