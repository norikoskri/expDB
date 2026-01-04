'use client';

import { useState, useRef, useEffect } from 'react';
import { v4 as uuidv4 } from 'uuid';
import { Message, ClarifiedConcern } from '@/types';
import { saveConcernSession } from '@/lib/storage/localStorage';
import Button from '@/components/ui/Button';
import Textarea from '@/components/ui/Textarea';

type ConcernChatProps = {
  onConcernClarified: (clarifiedConcern: ClarifiedConcern) => void;
};

export default function ConcernChat({ onConcernClarified }: ConcernChatProps) {
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [sessionId] = useState(uuidv4());
  const [originalInput, setOriginalInput] = useState('');
  const [questionCount, setQuestionCount] = useState(0);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  const handleSend = async () => {
    if (!input.trim() || isLoading) return;

    const userMessage: Message = {
      id: uuidv4(),
      role: 'user',
      content: input.trim(),
      timestamp: Date.now(),
    };

    // 最初のメッセージを記録
    if (messages.length === 0) {
      setOriginalInput(input.trim());
    }

    setMessages(prev => [...prev, userMessage]);
    setInput('');
    setIsLoading(true);

    try {
      // API呼び出し
      const response = await fetch('/api/clarify-concern', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          messages: [...messages, userMessage].map(m => ({
            role: m.role,
            content: m.content,
          })),
        }),
      });

      if (!response.ok) {
        throw new Error('API request failed');
      }

      // ストリーミングレスポンスを処理
      const reader = response.body?.getReader();
      const decoder = new TextDecoder();
      let assistantMessage: Message = {
        id: uuidv4(),
        role: 'assistant',
        content: '',
        timestamp: Date.now(),
      };

      setMessages(prev => [...prev, assistantMessage]);

      if (reader) {
        while (true) {
          const { done, value } = await reader.read();
          if (done) break;

          const chunk = decoder.decode(value);
          const lines = chunk.split('\n');

          for (const line of lines) {
            if (line.startsWith('data: ')) {
              const data = line.slice(6);
              if (data === '[DONE]') continue;

              try {
                const parsed = JSON.parse(data);
                if (parsed.text) {
                  assistantMessage.content += parsed.text;
                  setMessages(prev => {
                    const newMessages = [...prev];
                    newMessages[newMessages.length - 1] = { ...assistantMessage };
                    return newMessages;
                  });
                }
              } catch (e) {
                // JSON parse error - skip
              }
            }
          }
        }
      }

      // 質問カウントをインクリメント
      setQuestionCount(prev => prev + 1);

      // 具体化完了の判定
      checkClarificationComplete(assistantMessage.content);
    } catch (error) {
      console.error('Error:', error);
      const errorMessage: Message = {
        id: uuidv4(),
        role: 'assistant',
        content: 'エラーが発生しました。もう一度お試しください。',
        timestamp: Date.now(),
      };
      setMessages(prev => [...prev, errorMessage]);
    } finally {
      setIsLoading(false);
    }
  };

  const checkClarificationComplete = (content: string) => {
    // 「【具体化された悩み】」が含まれているかチェック
    if (content.includes('【具体化された悩み】')) {
      // 具体化された悩みとキーワードを抽出
      const clarifiedMatch = content.match(/【具体化された悩み】\s*([\s\S]*?)(?=【キーワード】|$)/);
      const keywordsMatch = content.match(/【キーワード】\s*([\s\S]*?)$/);

      const clarifiedText = clarifiedMatch ? clarifiedMatch[1].trim() : '';
      const keywordsText = keywordsMatch ? keywordsMatch[1].trim() : '';
      const keywords = keywordsText
        .split('\n')
        .map(line => line.replace(/^[-*]\s*/, '').trim())
        .filter(k => k.length > 0);

      if (clarifiedText) {
        const clarifiedConcern: ClarifiedConcern = {
          id: sessionId,
          originalInput: originalInput || messages[0]?.content || '',
          clarifiedText,
          keywords,
          conversationHistory: messages,
          createdAt: Date.now(),
        };

        saveConcernSession(clarifiedConcern);
        onConcernClarified(clarifiedConcern);
      }
    }
  };

  const handleManualComplete = () => {
    // 手動で具体化を完了する
    if (messages.length === 0) return;

    // ユーザーの発言を集めて悩みをまとめる
    const userMessages = messages.filter(m => m.role === 'user').map(m => m.content).join('\n\n');

    const clarifiedConcern: ClarifiedConcern = {
      id: sessionId,
      originalInput: originalInput || messages[0]?.content || '',
      clarifiedText: userMessages,
      keywords: extractKeywords(userMessages),
      conversationHistory: messages,
      createdAt: Date.now(),
    };

    saveConcernSession(clarifiedConcern);
    onConcernClarified(clarifiedConcern);
  };

  const extractKeywords = (text: string): string[] => {
    // 日本語対応のキーワード抽出
    const categoryKeywords = [
      '転職', 'キャリアチェンジ', 'キャリア', 'エンジニア', 'プログラミング', '開発', 'IT',
      '英語学習', '英語', 'TOEIC', '語学', '勉強',
      '上司', '人間関係', '職場', 'コミュニケーション',
      '副業', '起業', 'フリーランス',
      'メンタルヘルス', 'メンタル', 'ストレス', '休職', 'セルフケア',
      '未経験', '初心者', 'スキルアップ', 'スキル', '習慣化', '習慣', '成長',
      '学習', '継続', 'チャレンジ',
    ];

    const keywords: string[] = [];
    const lowerText = text.toLowerCase();

    // テキスト内に含まれるカテゴリキーワードを抽出
    categoryKeywords.forEach(keyword => {
      if (lowerText.includes(keyword.toLowerCase())) {
        keywords.push(keyword);
      }
    });

    // 最低限のキーワードがない場合、テキストから単語を抽出
    if (keywords.length === 0) {
      const words = text.split(/[、。\s]+/).filter(w => w.length > 2 && w.length < 10);
      keywords.push(...words.slice(0, 5));
    }

    return [...new Set(keywords)].slice(0, 8); // 重複を除去して最大8個
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    // 日本語入力中（変換中）はEnterキーを無視
    if (e.nativeEvent.isComposing) {
      return;
    }

    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  return (
    <div className="flex flex-col h-full">
      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {messages.length === 0 && (
          <div className="text-center text-gray-500 py-8">
            <p className="text-lg mb-2">悩みを聞かせてください</p>
            <p className="text-sm">AIが対話を通じて、悩みを具体化するお手伝いをします</p>
            <p className="text-xs mt-4 text-gray-400">通常3回程度の質問で具体化します</p>
          </div>
        )}

        {messages.length > 0 && (
          <div className="flex justify-between items-center mb-2 px-2">
            <span className="text-sm text-gray-500">質問 {questionCount}/3回</span>
          </div>
        )}

        {messages.map((message) => (
          <div
            key={message.id}
            className={`flex ${message.role === 'user' ? 'justify-end' : 'justify-start'}`}
          >
            <div
              className={`max-w-[80%] rounded-lg px-4 py-2 ${
                message.role === 'user'
                  ? 'bg-primary-600 text-white'
                  : 'bg-white border border-gray-200'
              }`}
            >
              <p className="whitespace-pre-wrap">{message.content}</p>
            </div>
          </div>
        ))}

        {isLoading && (
          <div className="flex justify-start">
            <div className="bg-white border border-gray-200 rounded-lg px-4 py-2">
              <p className="text-gray-500">入力中...</p>
            </div>
          </div>
        )}

        <div ref={messagesEndRef} />

        {/* この内容で進むボタン */}
        {messages.length > 0 && questionCount >= 1 && !isLoading && (
          <div className="flex justify-center pt-4">
            <Button
              onClick={handleManualComplete}
              variant="secondary"
              className="px-6"
            >
              この内容で進む
            </Button>
          </div>
        )}
      </div>

      <div className="border-t p-4 bg-white">
        <div className="flex gap-2">
          <Textarea
            value={input}
            onChange={setInput}
            onKeyDown={handleKeyDown}
            placeholder="メッセージを入力（Shift+Enterで改行）"
            rows={3}
            disabled={isLoading}
            className="flex-1"
          />
          <Button
            onClick={handleSend}
            disabled={!input.trim() || isLoading}
            variant="primary"
          >
            送信
          </Button>
        </div>
      </div>
    </div>
  );
}
