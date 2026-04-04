'use client';

import { useState, useRef, useEffect } from 'react';
import { v4 as uuidv4 } from 'uuid';
import { Message, ClarifiedConcern, Chapter } from '@/types';
import Button from '@/components/ui/Button';
import Textarea from '@/components/ui/Textarea';
import Spinner from '@/components/ui/Spinner';

type ConcernChatProps = {
  onConcernClarified: (clarifiedConcern: ClarifiedConcern) => void;
};

export default function ConcernChat({ onConcernClarified }: ConcernChatProps) {
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [originalInput, setOriginalInput] = useState('');
  const [questionCount, setQuestionCount] = useState(0);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleSend = async () => {
    if (!input.trim() || isLoading) return;

    const userMessage: Message = {
      id: uuidv4(),
      role: 'user',
      content: input.trim(),
      timestamp: Date.now(),
    };

    if (messages.length === 0) {
      setOriginalInput(input.trim());
    }

    setMessages(prev => [...prev, userMessage]);
    setInput('');
    setIsLoading(true);

    try {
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

      if (!response.ok) throw new Error('API request failed');

      const reader = response.body?.getReader();
      const decoder = new TextDecoder();
      const assistantMessage: Message = {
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
              } catch {
                // skip parse errors
              }
            }
          }
        }
      }

      setQuestionCount(prev => prev + 1);
      checkClarificationComplete(assistantMessage.content);
    } catch (error) {
      console.error('Error:', error);
      const errorMessage: Message = {
        id: uuidv4(),
        role: 'assistant',
        content: '通信エラーが発生しました。ネットワーク接続を確認して、もう一度お試しください。',
        timestamp: Date.now(),
      };
      setMessages(prev => [...prev, errorMessage]);
    } finally {
      setIsLoading(false);
    }
  };

  const checkClarificationComplete = (content: string) => {
    if (content.includes('【具体化された悩み】')) {
      const clarifiedMatch = content.match(/【具体化された悩み】\s*([\s\S]*?)(?=【キーワード】|$)/);
      const keywordsMatch = content.match(/【キーワード】\s*([\s\S]*?)(?=【キャリアタイプ】|$)/);
      const careerTypeMatch = content.match(/【キャリアタイプ】\s*([\s\S]*?)$/);

      const clarifiedText = clarifiedMatch ? clarifiedMatch[1].trim() : '';
      const keywordsText = keywordsMatch ? keywordsMatch[1].trim() : '';
      const keywords = keywordsText
        .split('\n')
        .map(line => line.replace(/^[-*]\s*/, '').trim())
        .filter(k => k.length > 0);

      let careerType: Chapter | undefined;
      if (careerTypeMatch) {
        const typeText = careerTypeMatch[1].trim();
        const validTypes: Chapter[] = [
          '社内キャリア', '転職', '起業・副業・フリーランス',
          'パートナー転勤', '男性のキャリア', '多様な職業と子育て'
        ];
        careerType = validTypes.find(t => typeText.includes(t));
      }

      if (clarifiedText) {
        onConcernClarified({
          originalInput: originalInput || messages[0]?.content || '',
          clarifiedText,
          keywords,
          careerType,
          conversationHistory: messages,
        });
      }
    }
  };

  const handleManualComplete = () => {
    if (messages.length === 0) return;

    const userMessages = messages.filter(m => m.role === 'user').map(m => m.content).join('\n\n');

    onConcernClarified({
      originalInput: originalInput || messages[0]?.content || '',
      clarifiedText: userMessages,
      keywords: extractKeywords(userMessages),
      conversationHistory: messages,
    });
  };

  const extractKeywords = (text: string): string[] => {
    const categoryKeywords = [
      '転職', 'キャリアチェンジ', 'キャリア', '復職', '育休', '時短',
      'マミートラック', '管理職', 'リーダー', '昇進',
      '副業', '起業', 'フリーランス', 'パラレル',
      '転勤', '引っ越し', '単身赴任',
      '保育園', '小1の壁', '学童',
      'スキルアップ', '資格', '学び直し',
      'メンタル', 'ストレス', 'モチベーション',
      'パートナー', '夫', '分担', '家事', '育児',
    ];

    const keywords: string[] = [];
    const lowerText = text.toLowerCase();

    categoryKeywords.forEach(keyword => {
      if (lowerText.includes(keyword.toLowerCase())) {
        keywords.push(keyword);
      }
    });

    if (keywords.length === 0) {
      const words = text.split(/[、。\s]+/).filter(w => w.length > 2 && w.length < 10);
      keywords.push(...words.slice(0, 5));
    }

    return [...new Set(keywords)].slice(0, 8);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.nativeEvent.isComposing) return;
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
            <p className="text-lg mb-2">今のモヤモヤを聞かせてください</p>
            <p className="text-sm">対話を通じて気持ちを整理し、似た経験のストーリーを探します</p>
            <p className="text-xs mt-4 text-gray-400">3回程度の対話で整理します</p>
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
            <div className="bg-white border border-gray-200 rounded-lg px-4 py-3 flex items-center gap-2">
              <Spinner size="sm" />
              <p className="text-gray-500 text-sm">考え中...</p>
            </div>
          </div>
        )}

        <div ref={messagesEndRef} />

        {messages.length > 0 && questionCount >= 1 && !isLoading && (
          <div className="flex justify-center pt-4">
            <Button onClick={handleManualComplete} variant="secondary" className="px-6">
              この悩みでストーリーを探す
            </Button>
          </div>
        )}
      </div>

      <div className="border-t p-3 sm:p-4 bg-white">
        <div className="flex gap-2">
          <Textarea
            value={input}
            onChange={setInput}
            onKeyDown={handleKeyDown}
            placeholder="メッセージを入力（Shift+Enterで改行）"
            rows={2}
            disabled={isLoading}
            className="flex-1"
          />
          <Button onClick={handleSend} disabled={!input.trim() || isLoading} variant="primary" className="self-end">
            送信
          </Button>
        </div>
      </div>
    </div>
  );
}
