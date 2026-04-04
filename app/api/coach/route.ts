import { NextRequest } from 'next/server';
import { genAI, MODEL } from '@/lib/ai/gemini';
import { createCoachPrompt } from '@/lib/ai/prompts';
import { Story } from '@/types';

export async function POST(req: NextRequest) {
  try {
    const { messages, story } = await req.json() as {
      messages: { role: 'user' | 'assistant'; content: string }[];
      story: Story;
    };

    if (!messages || !Array.isArray(messages) || !story) {
      return new Response('Invalid request body', { status: 400 });
    }

    const systemPrompt = createCoachPrompt(story);

    const model = genAI.getGenerativeModel({
      model: MODEL,
      systemInstruction: systemPrompt,
    });

    const contents = messages.map(msg => ({
      role: msg.role === 'assistant' ? 'model' : 'user',
      parts: [{ text: msg.content }],
    }));

    const result = await model.generateContentStream({ contents });

    const encoder = new TextEncoder();
    const readableStream = new ReadableStream({
      async start(controller) {
        try {
          for await (const chunk of result.stream) {
            const text = chunk.text();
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
