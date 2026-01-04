'use client';

import { useState } from 'react';
import { Experience } from '@/types';
import Input from '@/components/ui/Input';
import Textarea from '@/components/ui/Textarea';
import Button from '@/components/ui/Button';
import Badge from '@/components/ui/Badge';

type ExperienceFormProps = {
  experience?: Experience;
  onSave: (data: Omit<Experience, 'id' | 'createdAt' | 'updatedAt' | 'viewCount' | 'useCount'>) => void;
  onCancel: () => void;
};

export default function ExperienceForm({ experience, onSave, onCancel }: ExperienceFormProps) {
  const [title, setTitle] = useState(experience?.title || '');
  const [content, setContent] = useState(experience?.content || '');
  const [tags, setTags] = useState<string[]>(experience?.tags || []);
  const [tagInput, setTagInput] = useState('');
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [suggestedTags, setSuggestedTags] = useState<string[]>([]);

  const validate = (): boolean => {
    const newErrors: Record<string, string> = {};

    if (!title.trim()) {
      newErrors.title = 'タイトルを入力してください';
    }

    if (!content.trim()) {
      newErrors.content = '体験談の内容を入力してください';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (!validate()) {
      return;
    }

    onSave({
      title: title.trim(),
      content: content.trim(),
      tags,
    });
  };

  const handleAddTag = () => {
    const tag = tagInput.trim();
    if (tag && !tags.includes(tag)) {
      setTags([...tags, tag]);
      setTagInput('');
    }
  };

  const handleRemoveTag = (tagToRemove: string) => {
    setTags(tags.filter(tag => tag !== tagToRemove));
  };

  const handleTagInputKeyDown = (e: React.KeyboardEvent) => {
    // 日本語入力中（変換中）はEnterキーを無視
    if (e.nativeEvent.isComposing) {
      return;
    }

    if (e.key === 'Enter') {
      e.preventDefault();
      handleAddTag();
    }
  };

  // タイトルと内容からタグを自動生成
  const generateSuggestedTags = () => {
    const text = `${title} ${content}`.toLowerCase();
    const keywords: string[] = [];

    // キーワードマッピング
    const keywordMap: Record<string, string[]> = {
      '転職': ['転職', 'キャリアチェンジ', 'キャリア'],
      'エンジニア': ['エンジニア', 'プログラミング', '開発', 'IT'],
      '英語': ['英語学習', '英語', 'TOEIC', '語学'],
      '上司': ['人間関係', '職場', '上司', 'コミュニケーション'],
      '副業': ['副業', '起業', 'フリーランス'],
      'メンタル': ['メンタルヘルス', 'ストレス', '休職', 'セルフケア'],
      '学習': ['学習', 'スキルアップ', '勉強', '習慣化'],
      '未経験': ['未経験', '初心者', 'チャレンジ'],
    };

    // キーワードマッチング
    Object.entries(keywordMap).forEach(([key, values]) => {
      if (text.includes(key)) {
        keywords.push(...values.filter(v => !keywords.includes(v)));
      }
    });

    // 既存のタグを除外
    const newSuggestions = keywords.filter(k => !tags.includes(k)).slice(0, 5);
    setSuggestedTags(newSuggestions);
  };

  const handleAddSuggestedTag = (tag: string) => {
    if (!tags.includes(tag)) {
      setTags([...tags, tag]);
      setSuggestedTags(suggestedTags.filter(t => t !== tag));
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <Input
        label="タイトル"
        value={title}
        onChange={setTitle}
        placeholder="体験談のタイトルを入力"
        error={errors.title}
      />

      <Textarea
        label="体験談の内容"
        value={content}
        onChange={setContent}
        placeholder="あなたの体験を詳しく書いてください"
        rows={10}
        error={errors.content}
      />

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">
          タグ
        </label>
        <div className="flex gap-2 mb-2">
          <Input
            value={tagInput}
            onChange={setTagInput}
            placeholder="タグを入力してEnter"
            onKeyDown={handleTagInputKeyDown}
            className="flex-1"
          />
          <Button type="button" onClick={handleAddTag} variant="secondary">
            追加
          </Button>
          <Button type="button" onClick={generateSuggestedTags} variant="secondary">
            自動提案
          </Button>
        </div>

        {/* 提案されたタグ */}
        {suggestedTags.length > 0 && (
          <div className="mb-3 p-3 bg-blue-50 border border-blue-200 rounded-lg">
            <p className="text-sm font-medium text-blue-900 mb-2">タグ候補（クリックで追加）:</p>
            <div className="flex flex-wrap gap-2">
              {suggestedTags.map(tag => (
                <button
                  key={tag}
                  type="button"
                  onClick={() => handleAddSuggestedTag(tag)}
                  className="px-3 py-1 text-sm bg-white border border-blue-300 text-blue-700 rounded-full hover:bg-blue-100 transition-colors"
                >
                  + {tag}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* 現在のタグ */}
        <div className="flex flex-wrap gap-2">
          {tags.map(tag => (
            <Badge key={tag} variant="primary" onRemove={() => handleRemoveTag(tag)}>
              {tag}
            </Badge>
          ))}
        </div>
      </div>

      <div className="flex gap-2 justify-end">
        <Button type="button" onClick={onCancel} variant="secondary">
          キャンセル
        </Button>
        <Button type="submit" variant="primary">
          保存
        </Button>
      </div>
    </form>
  );
}
