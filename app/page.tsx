'use client';

import { useState } from 'react';
import { Experience, ClarifiedConcern } from '@/types';
import { incrementViewCount, incrementUseCount, searchExperiencesAsync } from '@/lib/services/experienceService';
import ConcernChat from '@/components/ConcernChat';
import ExperienceList from '@/components/ExperienceList';
import ExperienceDetail from '@/components/ExperienceDetail';
import ConsultantChat from '@/components/ConsultantChat';
import Button from '@/components/ui/Button';

type Phase = 'concern' | 'summary' | 'experience' | 'consultation';

export default function Home() {
  const [phase, setPhase] = useState<Phase>('concern');
  const [clarifiedConcern, setClarifiedConcern] = useState<ClarifiedConcern | null>(null);
  const [experiences, setExperiences] = useState<Experience[]>([]);
  const [selectedExperience, setSelectedExperience] = useState<Experience | null>(null);
  const [isSearching, setIsSearching] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleConcernClarified = (concern: ClarifiedConcern) => {
    setClarifiedConcern(concern);
    setPhase('summary');
  };

  const handleSearchExperiences = async () => {
    if (!clarifiedConcern) return;

    setIsSearching(true);

    try {
      // Supabase対応の非同期検索を実行
      const results = await searchExperiencesAsync(clarifiedConcern);

      console.log('=== 検索結果 ===');
      console.log('検索キーワード:', clarifiedConcern.keywords);
      console.log('見つかった体験談数:', results.length);
      console.log('体験談タイトル:', results.map((exp: Experience) => exp.title));

      setExperiences(results);
      setPhase('experience');
    } catch (error) {
      console.error('Search error:', error);
      setError('検索中にエラーが発生しました。もう一度お試しください。');
      setPhase('summary');
    } finally {
      setIsSearching(false);
    }
  };

  const handleSelectExperience = (experience: Experience) => {
    setSelectedExperience(experience);
    incrementViewCount(experience.id);
  };

  const handleStartConsultation = (experience: Experience) => {
    incrementUseCount(experience.id);
    setPhase('consultation');
  };

  const handleReset = () => {
    setPhase('concern');
    setClarifiedConcern(null);
    setExperiences([]);
    setSelectedExperience(null);
  };

  const handleBackToList = () => {
    setPhase('experience');
  };

  if (isSearching) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="text-center">
          <div className="inline-block animate-spin rounded-full h-12 w-12 border-4 border-primary-600 border-t-transparent mb-4"></div>
          <p className="text-lg text-gray-600 font-medium">関連する体験談を検索中...</p>
          <p className="text-sm text-gray-500 mt-2">少々お待ちください</p>
        </div>
      </div>
    );
  }

  return (
    <main className="container mx-auto p-4 max-w-6xl" role="main">
      {/* エラー表示 */}
      {error && (
        <div className="fixed top-4 right-4 bg-red-50 border border-red-200 text-red-800 px-4 py-3 rounded-lg shadow-lg max-w-md z-50 animate-fade-in">
          <div className="flex items-start gap-3">
            <svg className="w-5 h-5 text-red-600 mt-0.5 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
              <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
            </svg>
            <div className="flex-1">
              <p className="font-medium text-sm">{error}</p>
            </div>
            <button
              onClick={() => setError(null)}
              className="text-red-600 hover:text-red-800 transition-colors"
              aria-label="閉じる"
            >
              <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z" clipRule="evenodd" />
              </svg>
            </button>
          </div>
        </div>
      )}

      {/* フェーズ1: 悩み具体化 */}
      {phase === 'concern' && (
        <div className="max-w-3xl mx-auto">
          <div className="mb-6">
            <h1 className="text-3xl font-bold mb-2">悩みを相談する</h1>
            <p className="text-gray-600">
              AIとの対話を通じて、あなたの悩みを具体化します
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
              あなたの悩みを整理しました。体験談を検索して、解決のヒントを見つけましょう
            </p>
          </div>

          <div className="bg-white rounded-lg shadow-sm border p-8">
            <div className="mb-8">
              <h2 className="text-xl font-semibold text-gray-900 mb-4 flex items-center gap-2">
                <svg className="w-6 h-6 text-primary-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                </svg>
                具体化された悩み
              </h2>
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

            <div className="flex gap-3 justify-center pt-4">
              <Button onClick={() => setPhase('concern')} variant="secondary">
                やり直す
              </Button>
              <Button onClick={handleSearchExperiences} variant="primary" className="px-8">
                体験談を検索する
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* フェーズ3: 体験談選択 */}
      {phase === 'experience' && (
        <div>
          <div className="mb-6 flex justify-between items-center">
            <div>
              <h1 className="text-3xl font-bold mb-2">体験談を選ぶ</h1>
              <p className="text-gray-600">
                あなたの悩みに関連する体験談が見つかりました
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

          {experiences.length === 0 ? (
            <div className="text-center py-12">
              <svg className="mx-auto h-12 w-12 text-gray-400 mb-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.172 16.172a4 4 0 015.656 0M9 10h.01M15 10h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              <p className="text-lg text-gray-600 font-medium mb-2">関連する体験談が見つかりませんでした</p>
              <p className="text-sm text-gray-500 mb-6">体験談管理ページから新しい体験談を追加してください</p>
              <div className="flex gap-3 justify-center">
                <Button onClick={handleReset} variant="primary">
                  最初から
                </Button>
                <Button onClick={() => window.location.href = '/manage'} variant="secondary">
                  体験談を追加
                </Button>
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <ExperienceList
                  experiences={experiences}
                  onSelect={handleSelectExperience}
                  selectedId={selectedExperience?.id}
                />
              </div>
            <div>
              {selectedExperience ? (
                <div className="sticky top-4">
                  <ExperienceDetail
                    experience={selectedExperience}
                    onStartConsultation={handleStartConsultation}
                  />
                </div>
              ) : (
                <div className="text-center text-gray-500 py-12">
                  <p>左の体験談をクリックして詳細を表示</p>
                </div>
              )}
              </div>
            </div>
          )}
        </div>
      )}

      {/* フェーズ3: AI相談 */}
      {phase === 'consultation' && selectedExperience && clarifiedConcern && (
        <div className="max-w-3xl mx-auto">
          <div className="mb-6">
            <h1 className="text-3xl font-bold mb-2">AI相談</h1>
            <p className="text-gray-600">体験者: {selectedExperience.title}</p>
          </div>
          <div className="bg-white rounded-lg shadow-sm border h-[600px]">
            <ConsultantChat
              experience={selectedExperience}
              clarifiedConcern={clarifiedConcern}
              onBack={handleBackToList}
            />
          </div>
        </div>
      )}
    </main>
  );
}
