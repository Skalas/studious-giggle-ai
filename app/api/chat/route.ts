import { NextRequest, NextResponse } from 'next/server';
import OpenAI from 'openai';
import Anthropic from '@anthropic-ai/sdk';
import { GoogleGenerativeAI } from '@google/generative-ai';

export const runtime = 'edge';

interface Message {
  role: 'user' | 'assistant' | 'system';
  content: string;
}

interface ChatRequest {
  messages: Message[];
  model: string;
}

// Initialize API clients
const getOpenAI = () => new OpenAI({ apiKey: process.env.OPENAI_API_KEY });
const getAnthropic = () => new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });
const getGoogleAI = () => new GoogleGenerativeAI(process.env.GOOGLE_AI_API_KEY || '');

// Helper to convert messages for Claude
function convertMessagesForClaude(messages: Message[]) {
  const systemMessages = messages.filter(m => m.role === 'system');
  const nonSystemMessages = messages.filter(m => m.role !== 'system');

  return {
    system: systemMessages.map(m => m.content).join('\n') || undefined,
    messages: nonSystemMessages.map(m => ({
      role: m.role as 'user' | 'assistant',
      content: m.content
    }))
  };
}

// Helper to convert messages for Gemini
function convertMessagesForGemini(messages: Message[]) {
  const history = messages.slice(0, -1).map(m => ({
    role: m.role === 'assistant' ? 'model' : 'user',
    parts: [{ text: m.content }]
  }));

  const lastMessage = messages[messages.length - 1];

  return {
    history,
    message: lastMessage.content
  };
}

export async function POST(req: NextRequest) {
  try {
    const { messages, model } = await req.json() as ChatRequest;

    if (!messages || messages.length === 0) {
      return NextResponse.json(
        { error: 'Messages are required' },
        { status: 400 }
      );
    }

    // OpenAI models (GPT and o-series)
    if (model.startsWith('gpt-') || model.startsWith('o1') || model.startsWith('o-')) {
      const openai = getOpenAI();
      const stream = await openai.chat.completions.create({
        model: model,
        messages: messages,
        stream: true,
      });

      const encoder = new TextEncoder();
      const customStream = new ReadableStream({
        async start(controller) {
          try {
            for await (const chunk of stream) {
              const text = chunk.choices[0]?.delta?.content || '';
              if (text) {
                controller.enqueue(encoder.encode(text));
              }
            }
            controller.close();
          } catch (error) {
            controller.error(error);
          }
        },
      });

      return new Response(customStream, {
        headers: {
          'Content-Type': 'text/plain; charset=utf-8',
          'Transfer-Encoding': 'chunked',
        },
      });
    }

    // Anthropic (Claude) models
    if (model.startsWith('claude-')) {
      const anthropic = getAnthropic();
      const { system, messages: claudeMessages } = convertMessagesForClaude(messages);

      const stream = await anthropic.messages.create({
        model: model,
        max_tokens: 4096,
        messages: claudeMessages,
        system,
        stream: true,
      });

      const encoder = new TextEncoder();
      const customStream = new ReadableStream({
        async start(controller) {
          try {
            for await (const chunk of stream) {
              if (chunk.type === 'content_block_delta' &&
                  chunk.delta.type === 'text_delta') {
                controller.enqueue(encoder.encode(chunk.delta.text));
              }
            }
            controller.close();
          } catch (error) {
            controller.error(error);
          }
        },
      });

      return new Response(customStream, {
        headers: {
          'Content-Type': 'text/plain; charset=utf-8',
          'Transfer-Encoding': 'chunked',
        },
      });
    }

    // Google (Gemini) models
    if (model.startsWith('gemini-')) {
      const genAI = getGoogleAI();
      const geminiModel = genAI.getGenerativeModel({ model: model });

      const { history, message } = convertMessagesForGemini(messages);
      const chat = geminiModel.startChat({ history });
      const result = await chat.sendMessageStream(message);

      const encoder = new TextEncoder();
      const customStream = new ReadableStream({
        async start(controller) {
          try {
            for await (const chunk of result.stream) {
              const text = chunk.text();
              if (text) {
                controller.enqueue(encoder.encode(text));
              }
            }
            controller.close();
          } catch (error) {
            controller.error(error);
          }
        },
      });

      return new Response(customStream, {
        headers: {
          'Content-Type': 'text/plain; charset=utf-8',
          'Transfer-Encoding': 'chunked',
        },
      });
    }

    return NextResponse.json(
      { error: 'Unsupported model' },
      { status: 400 }
    );

  } catch (error: any) {
    console.error('Chat API Error:', error);
    return NextResponse.json(
      { error: error.message || 'Internal server error' },
      { status: 500 }
    );
  }
}
