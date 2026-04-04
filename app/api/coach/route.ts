import { NextRequest } from 'next/server';
import { anthropic, MODEL } from '@/lib/ai/claude';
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

    const stream = await anthropic.messages.stream({
      model: MODEL,
      max_tokens: 1024,
      system: systemPrompt,
      messages: messages.map(msg => ({
        role: msg.role,
        content: msg.content,
      })),
    });

    const encoder = new TextEncoder();
    const readableStream = new ReadableStream({
      async start(controller) {
        try {
          for await (const event of stream) {
            if (event.type === 'content_block_delta' && event.delta.type === 'text_delta') {
              const text = event.delta.text;
              if (text) {
                controller.enqueue(encoder.encode(`data: ${JSON.stringify({ text })}\n\n`));
              }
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
