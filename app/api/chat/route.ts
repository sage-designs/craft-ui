import { streamText, UIMessage, convertToModelMessages } from 'ai';
import { openai } from '@ai-sdk/openai';
import { createOpenAI } from '@ai-sdk/openai';
import { z } from 'zod';

// Allow streaming responses up to 30 seconds
export const maxDuration = 30;

// Configuration for different AI providers
const providers = {
  'openai/gpt-4o': openai('gpt-4o'),
  'openai/gpt-4o-mini': openai('gpt-4o-mini'),
  'openai/gpt-3.5-turbo': openai('gpt-3.5-turbo'),
  // Add more providers as needed
};

// Request schema validation
const requestSchema = z.object({
  messages: z.array(z.any()),
  model: z.string().default('openai/gpt-4o-mini'),
  webSearch: z.boolean().default(false),
  systemPrompt: z.string().optional(),
  temperature: z.number().min(0).max(2).default(0.7),
  maxTokens: z.number().positive().default(4000),
});

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const {
      messages,
      model,
      webSearch,
      systemPrompt,
      temperature,
      maxTokens,
    } = requestSchema.parse(body);

    // Get the appropriate model
    const selectedModel = providers[model as keyof typeof providers] || providers['openai/gpt-4o-mini'];

    // Convert UI messages to model messages
    const modelMessages = convertToModelMessages(messages);

    // Determine system prompt based on context
    let finalSystemPrompt = systemPrompt || 'You are a helpful AI assistant.';
    
    if (webSearch) {
      finalSystemPrompt += ' When providing information, be thorough and cite sources when appropriate.';
    }

    const result = streamText({
      model: selectedModel,
      messages: modelMessages,
      system: finalSystemPrompt,
      temperature,
      maxTokens,
      // Enable experimental features for reasoning
      experimental_providerMetadata: {
        openai: {
          reasoning: true,
        },
      },
    });

    return result.toDataStreamResponse({
      sendSources: webSearch,
      sendReasoning: true,
    });
  } catch (error) {
    console.error('Error in enhanced chat API:', error);
    
    if (error instanceof z.ZodError) {
      return new Response(JSON.stringify({ error: 'Invalid request format', details: error.errors }), {
        status: 400,
        headers: { 'Content-Type': 'application/json' },
      });
    }

    return new Response(
      JSON.stringify({ error: 'Internal server error' }),
      { 
        status: 500,
        headers: { 'Content-Type': 'application/json' },
      }
    );
  }
}
