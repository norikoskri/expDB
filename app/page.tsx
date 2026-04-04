'use client';

import { useState } from 'react';
import { Story, ClarifiedConcern } from '@/types';
import { matchStories } from '@/lib/services/storyService';
import ConcernChat from '@/components/ConcernChat';
import StoryList from '@/components/StoryList';
import StoryDetail from '@/components/StoryDetail';
import CoachChat from '@/components/CoachChat';
import Button from '@/components/ui/Button';

type Phase = 'concern' | 'summary' | 'stories' | 'coaching';

export default function Home() {
  const [phase, setPhase] = useState<Phase>('concern');
  const [clarifiedConcern, setClarifiedConcern] = useState<ClarifiedConcern | null>(null);
  const [matchedStories, setMatchedStories] = useState<Story[]>([]);
  const [selectedStory, setSelectedStory] = useState<Story | null>(null);

  const handleConcernClarified = (concern: ClarifiedConcern) => {
    setClarifiedConcern(concern);
    setPhase('summary');
  };

  const handleSearchStories = () => {
    if (!clarifiedConcern) return;

    const results = matchStories(clarifiedConcern);
    setMatchedStories(results.map(r => r.story));
    setPhase('stories');
  };

  const handleSelectStory = (story: Story) => {
    setSelectedStory(story);
  };

  const handleStartCoaching = (story: Story) => {
    setSelectedStory(story);
    setPhase('coaching');
  };

  const handleReset = () => {
    setPhase('concern');
    setClarifiedConcern(null);
    setMatchedStories([]);
    setSelectedStory(null);
  };

  return (
    <main className="container mx-auto p-4 max-w-6xl" role="main">
      {/* フェーズ1: 悩み具体化 */}
      {phase === 'concern' && (
        <div className="max-w-3xl mx-auto">
          <div className="mb-6">
            <h1 className="text-3xl font-bold mb-2">キャリアの悩みを話してみませんか？</h1>
            <p className="text-gray-600">
              AIが対話を通じて、あなたの悩みを具体化するお手伝いをします
            </p>
          </div>
          <div className="bg-white rounded-lg shadow-sm border h-[600px]">
            <ConcernChat onConcernClarified={handleConcernClarified} />
          </div>
        </div>
      )}

      {/* フェーズ2: 具体化完了サマリー */}
      {phase === 'summary' && clarifiedConcern && (
        <div className="max-w-3xl mx-auto">
          <div className="mb-6">
            <h1 className="text-3xl font-bold mb-2">悩みが具体化されました</h1>
            <p className="text-gray-600">
              近い経験を持つ人のストーリーを探しましょう
            </p>
          </div>

          <div className="bg-white rounded-lg shadow-sm border p-8">
            <div className="mb-8">
              <h2 className="text-xl font-semibold text-gray-900 mb-4">具体化された悩み</h2>
              <div className="bg-primary-50 border border-primary-200 rounded-lg p-6">
                <p className="text-gray-800 leading-relaxed whitespace-pre-wrap">
                  {clarifiedConcern.clarifiedText}
                </p>
              </div>
            </div>

            {clarifiedConcern.keywords.length > 0 && (
              <div className="mb-8">
                <h3 className="text-lg font-semibold text-gray-900 mb-3">キーワード</h3>
                <div className="flex flex-wrap gap-2">
                  {clarifiedConcern.keywords.map((keyword, index) => (
                    <span
                      key={index}
                      className="px-4 py-2 bg-primary-100 text-primary-800 rounded-full text-sm font-medium"
                    >
                      {keyword}
                    </span>
                  ))}
                </div>
              </div>
            )}

            {clarifiedConcern.careerType && (
              <div className="mb-8">
                <h3 className="text-lg font-semibold text-gray-900 mb-3">キャリアタイプ</h3>
                <span className="px-4 py-2 bg-primary-600 text-white rounded-full text-sm font-medium">
                  {clarifiedConcern.careerType}
                </span>
              </div>
            )}

            <div className="flex gap-3 justify-center pt-4">
              <Button onClick={() => setPhase('concern')} variant="secondary">
                やり直す
              </Button>
              <Button onClick={handleSearchStories} variant="primary" className="px-8">
                ストーリーを探す
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* フェーズ3: ストーリー選択 */}
      {phase === 'stories' && (
        <div>
          <div className="mb-6 flex justify-between items-center">
            <div>
              <h1 className="text-3xl font-bold mb-2">ストーリーを選ぶ</h1>
              <p className="text-gray-600">
                あなたの悩みに近い経験を持つ人のストーリーが見つかりました
              </p>
            </div>
            <div className="flex gap-2">
              <Button onClick={() => setPhase('summary')} variant="secondary">
                戻る
              </Button>
              <Button onClick={handleReset} variant="secondary">
                最初から
              </Button>
            </div>
          </div>

          {clarifiedConcern && (
            <div className="bg-primary-50 border border-primary-200 rounded-lg p-4 mb-6">
              <h3 className="font-semibold text-primary-900 mb-2">具体化された悩み</h3>
              <p className="text-primary-800 text-sm">{clarifiedConcern.clarifiedText}</p>
            </div>
          )}

          {matchedStories.length === 0 ? (
            <div className="text-center py-12">
              <p className="text-lg text-gray-600 font-medium mb-2">関連するストーリーが見つかりませんでした</p>
              <p className="text-sm text-gray-500 mb-6">別のキーワードで試してみてください</p>
              <Button onClick={handleReset} variant="primary">
                最初から
              </Button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <StoryList
                  stories={matchedStories}
                  onSelect={handleSelectStory}
                  selectedId={selectedStory?.id}
                />
              </div>
              <div>
                {selectedStory ? (
                  <div className="sticky top-4">
                    <StoryDetail
                      story={selectedStory}
                      onStartCoaching={handleStartCoaching}
                    />
                  </div>
                ) : (
                  <div className="text-center text-gray-500 py-12">
                    <p>左のストーリーをクリックして詳細を表示</p>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      )}

      {/* フェーズ4: AI壁打ち */}
      {phase === 'coaching' && selectedStory && clarifiedConcern && (
        <div className="max-w-3xl mx-auto">
          <div className="mb-6">
            <h1 className="text-3xl font-bold mb-2">壁打ち</h1>
            <p className="text-gray-600">{selectedStory.profile.name}さんの経験をもとに対話します</p>
          </div>
          <div className="bg-white rounded-lg shadow-sm border h-[600px]">
            <CoachChat
              story={selectedStory}
              clarifiedConcern={clarifiedConcern}
              onBack={() => setPhase('stories')}
            />
          </div>
        </div>
      )}
    </main>
  );
}
