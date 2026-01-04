import { NextRequest } from 'next/server';
import { openai, MODEL } from '@/lib/ai/claude';
import { createConsultantPrompt } from '@/lib/ai/prompts';
import { Experience } from '@/types';

export async function POST(req: NextRequest) {
  try {
    const { messages, experience }: { messages: { role: 'user' | 'assistant'; content: string }[]; experience: Experience } = await req.json();

    if (!messages || !Array.isArray(messages) || !experience) {
      return new Response('Invalid request body', { status: 400 });
    }

    // 体験談ベースのシステムプロンプトを生成
    const systemPrompt = createConsultantPrompt(experience);

    // OpenAI APIをストリーミングモードで呼び出し
    const stream = await openai.chat.completions.create({
      model: MODEL,
      messages: [
        { role: 'system', content: systemPrompt },
        ...messages.map(msg => ({
          role: msg.role,
          content: msg.content,
        })),
      ],
      stream: true,
      max_tokens: 1024,
    });

    // ストリーミングレスポンスを作成
    const encoder = new TextEncoder();
    const readableStream = new ReadableStream({
      async start(controller) {
        try {
          for await (const chunk of stream) {
            const text = chunk.choices[0]?.delta?.content || '';
            if (text) {
              controller.enqueue(encoder.encode(`data: ${JSON.stringify({ text })}\n\n`));
            }
          }
          controller.enqueue(encoder.encode('data: [DONE]\n\n'));
          controller.close();
        } catch (error) {
          console.error('Streaming error:', error);
          controller.error(error);
        }
      },
    });

    return new Response(readableStream, {
      headers: {
        'Content-Type': 'text/event-stream',
        'Cache-Control': 'no-cache',
        'Connection': 'keep-alive',
      },
    });
  } catch (error) {
    console.error('API error:', error);
    return new Response('Internal server error', { status: 500 });
  }
}
