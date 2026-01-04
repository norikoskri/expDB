import { createClient } from '@supabase/supabase-js';
import { Experience } from '@/types';

// Supabase クライアント設定
const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseAnonKey) {
  console.warn('Supabase environment variables are not set. Using localStorage fallback.');
}

// Supabase クライアント（環境変数が設定されている場合のみ初期化）
export const supabase = supabaseUrl && supabaseAnonKey
  ? createClient(supabaseUrl, supabaseAnonKey)
  : null;

// Supabase用の型（DBのカラム名はスネークケース）
type SupabaseExperience = {
  id: string;
  title: string;
  content: string;
  tags: string[];
  view_count: number;
  use_count: number;
  created_at: string;
  updated_at: string;
};

// Supabase形式からアプリ形式に変換
function toAppExperience(dbExp: SupabaseExperience): Experience {
  return {
    id: dbExp.id,
    title: dbExp.title,
    content: dbExp.content,
    tags: dbExp.tags || [],
    viewCount: dbExp.view_count,
    useCount: dbExp.use_count,
    createdAt: new Date(dbExp.created_at).getTime(),
    updatedAt: new Date(dbExp.updated_at).getTime(),
  };
}

// 体験談の取得（Supabaseから）
export async function getExperiencesFromSupabase(): Promise<Experience[]> {
  if (!supabase) {
    console.warn('Supabase client not initialized');
    return [];
  }

  try {
    const { data, error } = await supabase
      .from('experiences')
      .select('*')
      .order('created_at', { ascending: false });

    if (error) {
      console.error('Failed to fetch experiences from Supabase:', error);
      return [];
    }

    return (data as SupabaseExperience[]).map(toAppExperience);
  } catch (error) {
    console.error('Failed to get experiences from Supabase:', error);
    return [];
  }
}

// 閲覧回数のインクリメント（Supabase）
export async function incrementViewCount(experienceId: string): Promise<void> {
  if (!supabase) return;

  try {
    // 現在の値を取得してインクリメント
    const { data: current } = await supabase
      .from('experiences')
      .select('view_count')
      .eq('id', experienceId)
      .single();

    if (current) {
      await supabase
        .from('experiences')
        .update({ view_count: (current.view_count || 0) + 1 })
        .eq('id', experienceId);
    }
  } catch (error) {
    console.error('Failed to increment view count:', error);
  }
}

// 使用回数のインクリメント（Supabase）
export async function incrementUseCount(experienceId: string): Promise<void> {
  if (!supabase) return;

  try {
    // 現在の値を取得してインクリメント
    const { data: current } = await supabase
      .from('experiences')
      .select('use_count')
      .eq('id', experienceId)
      .single();

    if (current) {
      await supabase
        .from('experiences')
        .update({ use_count: (current.use_count || 0) + 1 })
        .eq('id', experienceId);
    }
  } catch (error) {
    console.error('Failed to increment use count:', error);
  }
}

// Supabaseが使用可能かチェック
export function isSupabaseEnabled(): boolean {
  return supabase !== null;
}
