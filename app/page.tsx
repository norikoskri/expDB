'use client';

import { useState } from 'react';
import { Story, ClarifiedConcern } from '@/types';
import { matchStories } from '@/lib/services/storyService';
import ConcernChat from '@/components/ConcernChat';
import StoryList from '@/components/StoryList';
import StoryDetail from '@/components/StoryDetail';
import CoachChat from '@/components/CoachChat';
import StepIndicator from '@/components/ui/StepIndicator';
import Button from '@/components/ui/Button';

type Phase = 'landing' | 'concern' | 'summary' | 'stories' | 'coaching';

export default function Home() {
  const [phase, setPhase] = useState<Phase>('landing');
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

  if (phase === 'landing') {
    return (
      <main role="main">
        {/* Hero Section */}
        <section className="bg-gradient-to-b from-primary-50 to-white">
          <div className="container mx-auto px-4 py-12 sm:py-20 max-w-4xl text-center">
            <p className="text-primary-600 font-medium text-sm sm:text-base mb-3">
              ikumado 育休＆共働きコミュニティ
            </p>
            <h1 className="text-3xl sm:text-4xl lg:text-5xl font-bold text-gray-900 mb-4 sm:mb-6 leading-tight">
              ワーママキャリア図鑑
            </h1>
            <p className="text-lg sm:text-xl text-gray-600 mb-8 sm:mb-10 leading-relaxed max-w-2xl mx-auto">
              40人のリアルなキャリアストーリーをもとに、<br className="hidden sm:inline" />
              AIがあなたの壁打ち相手になります
            </p>
            <Button
              onClick={() => setPhase('concern')}
              variant="primary"
              size="lg"
              className="px-8 sm:px-12 text-base sm:text-lg shadow-md"
            >
              モヤモヤを言葉にして、似た経験を探す
            </Button>
          </div>
        </section>

        {/* Book Introduction */}
        <section className="bg-white py-10 sm:py-16">
          <div className="container mx-auto px-4 max-w-4xl">
            <h2 className="text-2xl sm:text-3xl font-bold text-center text-gray-900 mb-3">
              キャリア図鑑とは？
            </h2>
            <p className="text-center text-gray-500 mb-8 sm:mb-12 max-w-2xl mx-auto">
              育休・共働きコミュニティ ikumado が集めた、40人のワーキングマザー＆ファーザーのリアルなキャリアストーリー集です
            </p>

            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 sm:gap-4 mb-8 sm:mb-12">
              {[
                { label: '社内キャリア', count: 9, emoji: '📈' },
                { label: '転職', count: 9, emoji: '🔄' },
                { label: '起業・副業', count: 8, emoji: '🚀' },
                { label: 'パートナー転勤', count: 4, emoji: '✈️' },
                { label: '男性のキャリア', count: 6, emoji: '👨‍👧' },
                { label: '多様な職業', count: 4, emoji: '🌈' },
              ].map((chapter) => (
                <div
                  key={chapter.label}
                  className="bg-gray-50 rounded-xl p-4 text-center"
                >
                  <span className="text-2xl mb-1 block">{chapter.emoji}</span>
                  <p className="font-semibold text-gray-800 text-sm sm:text-base">{chapter.label}</p>
                  <p className="text-primary-600 text-xs sm:text-sm">{chapter.count}人のストーリー</p>
                </div>
              ))}
            </div>

            <div className="bg-primary-50 rounded-xl p-5 sm:p-8 text-center">
              <p className="text-gray-700 leading-relaxed text-sm sm:text-base">
                転職、復職、育休、時短、キャリアチェンジ、起業...。<br />
                悩みながらも自分らしいキャリアを歩んできた<strong>40人のリアルな声</strong>が詰まっています。<br className="hidden sm:inline" />
                このアプリでは、あなたの悩みに近い経験をもつ人をAIが見つけ出し、<br className="hidden sm:inline" />
                その人の視点で<strong>壁打ち相手</strong>になります。
              </p>
            </div>
          </div>
        </section>

        {/* How It Works */}
        <section className="bg-gray-50 py-10 sm:py-16">
          <div className="container mx-auto px-4 max-w-4xl">
            <h2 className="text-2xl sm:text-3xl font-bold text-center text-gray-900 mb-8 sm:mb-12">
              使い方
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 sm:gap-8">
              {[
                {
                  step: '1',
                  title: '悩みを話す',
                  description: 'キャリアや育児の悩みをAIに話してください。対話を通じて、悩みを具体化します。',
                  icon: '💬',
                },
                {
                  step: '2',
                  title: 'ストーリーを選ぶ',
                  description: 'あなたの悩みに近い経験をもつ人のストーリーが見つかります。気になる人を選んでください。',
                  icon: '📖',
                },
                {
                  step: '3',
                  title: '壁打ちする',
                  description: '選んだ人の経験をもとに、AIが壁打ち相手になります。答えではなく、気づきを一緒に探します。',
                  icon: '🤝',
                },
              ].map((item) => (
                <div key={item.step} className="bg-white rounded-xl p-6 text-center shadow-sm">
                  <span className="text-3xl sm:text-4xl mb-3 block">{item.icon}</span>
                  <div className="inline-flex items-center justify-center w-7 h-7 rounded-full bg-primary-100 text-primary-700 text-sm font-bold mb-2">
                    {item.step}
                  </div>
                  <h3 className="font-bold text-gray-900 text-lg mb-2">{item.title}</h3>
                  <p className="text-gray-600 text-sm leading-relaxed">{item.description}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* CTA */}
        <section className="bg-white py-10 sm:py-16">
          <div className="container mx-auto px-4 max-w-4xl text-center">
            <h2 className="text-xl sm:text-2xl font-bold text-gray-900 mb-3">
              「相談するほどでもないけど、誰かの経験を聞きたい」
            </h2>
            <p className="text-gray-500 mb-6 sm:mb-8 text-sm sm:text-base">
              そんなあなたのための壁打ちツールです
            </p>
            <Button
              onClick={() => setPhase('concern')}
              variant="primary"
              size="lg"
              className="px-8 sm:px-12 text-base sm:text-lg shadow-md"
            >
              モヤモヤを言葉にして、似た経験を探す
            </Button>
          </div>
        </section>
      </main>
    );
  }

  return (
    <main className="container mx-auto px-4 py-4 sm:py-6 max-w-6xl" role="main">
      <StepIndicator currentStep={phase} />

      {/* フェーズ1: 悩み具体化 */}
      {phase === 'concern' && (
        <div className="max-w-3xl mx-auto">
          <div className="mb-4 sm:mb-6">
            <h1 className="text-2xl sm:text-3xl font-bold mb-2">モヤモヤを言葉にしてみましょう</h1>
            <p className="text-gray-600 text-sm sm:text-base">
              AIとの対話で気持ちを整理して、似た経験をもつ人のストーリーを探します
            </p>
          </div>
          <div className="bg-white rounded-lg shadow-sm border h-[calc(100dvh-240px)] min-h-[400px] max-h-[700px]">
            <ConcernChat onConcernClarified={handleConcernClarified} />
          </div>
        </div>
      )}

      {/* フェーズ2: 具体化完了サマリー */}
      {phase === 'summary' && clarifiedConcern && (
        <div className="max-w-3xl mx-auto">
          <div className="mb-4 sm:mb-6">
            <h1 className="text-2xl sm:text-3xl font-bold mb-2">悩みが具体化されました</h1>
            <p className="text-gray-600 text-sm sm:text-base">
              近い経験を持つ人のストーリーを探しましょう
            </p>
          </div>

          <div className="bg-white rounded-lg shadow-sm border p-5 sm:p-8">
            <div className="mb-6 sm:mb-8">
              <h2 className="text-lg sm:text-xl font-semibold text-gray-900 mb-3 sm:mb-4">具体化された悩み</h2>
              <div className="bg-primary-50 border border-primary-200 rounded-lg p-4 sm:p-6">
                <p className="text-gray-800 leading-relaxed whitespace-pre-wrap text-sm sm:text-base">
                  {clarifiedConcern.clarifiedText}
                </p>
              </div>
            </div>

            {clarifiedConcern.keywords.length > 0 && (
              <div className="mb-6 sm:mb-8">
                <h3 className="text-base sm:text-lg font-semibold text-gray-900 mb-3">キーワード</h3>
                <div className="flex flex-wrap gap-2">
                  {clarifiedConcern.keywords.map((keyword, index) => (
                    <span
                      key={index}
                      className="px-3 sm:px-4 py-1.5 sm:py-2 bg-primary-100 text-primary-800 rounded-full text-xs sm:text-sm font-medium"
                    >
                      {keyword}
                    </span>
                  ))}
                </div>
              </div>
            )}

            {clarifiedConcern.careerType && (
              <div className="mb-6 sm:mb-8">
                <h3 className="text-base sm:text-lg font-semibold text-gray-900 mb-3">キャリアタイプ</h3>
                <span className="px-3 sm:px-4 py-1.5 sm:py-2 bg-primary-600 text-white rounded-full text-xs sm:text-sm font-medium">
                  {clarifiedConcern.careerType}
                </span>
              </div>
            )}

            <div className="flex gap-3 justify-center pt-4">
              <Button onClick={() => setPhase('concern')} variant="secondary">
                やり直す
              </Button>
              <Button onClick={handleSearchStories} variant="primary" className="px-6 sm:px-8">
                ストーリーを探す
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* フェーズ3: ストーリー選択 */}
      {phase === 'stories' && (
        <div>
          <div className="mb-4 sm:mb-6 flex flex-col sm:flex-row sm:justify-between sm:items-center gap-3">
            <div>
              <h1 className="text-2xl sm:text-3xl font-bold mb-1 sm:mb-2">ストーリーを選ぶ</h1>
              <p className="text-gray-600 text-sm sm:text-base">
                あなたの悩みに近い経験を持つ人のストーリーが見つかりました
              </p>
            </div>
            <div className="flex gap-2 shrink-0">
              <Button onClick={() => setPhase('summary')} variant="secondary" size="sm">
                戻る
              </Button>
              <Button onClick={handleReset} variant="secondary" size="sm">
                最初から
              </Button>
            </div>
          </div>

          {clarifiedConcern && (
            <div className="bg-primary-50 border border-primary-200 rounded-lg p-3 sm:p-4 mb-4 sm:mb-6">
              <h3 className="font-semibold text-primary-900 mb-1 sm:mb-2 text-sm sm:text-base">具体化された悩み</h3>
              <p className="text-primary-800 text-xs sm:text-sm">{clarifiedConcern.clarifiedText}</p>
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
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 sm:gap-6">
              <div>
                <StoryList
                  stories={matchedStories}
                  onSelect={handleSelectStory}
                  onStartCoaching={handleStartCoaching}
                  selectedId={selectedStory?.id}
                  showInlineDetail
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
                  <div className="hidden lg:flex items-center justify-center text-gray-400 py-12 border-2 border-dashed border-gray-200 rounded-lg">
                    <p>ストーリーをクリックして詳細を表示</p>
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
          <div className="mb-4 sm:mb-6">
            <h1 className="text-2xl sm:text-3xl font-bold mb-1 sm:mb-2">壁打ち</h1>
            <p className="text-gray-600 text-sm sm:text-base">{selectedStory.profile.name}さんの経験をもとに対話します</p>
          </div>
          <div className="bg-white rounded-lg shadow-sm border h-[calc(100dvh-240px)] min-h-[400px] max-h-[700px]">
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
