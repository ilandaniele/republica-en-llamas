import { isRecord } from '../http.js';

const AI_MODEL = '@cf/google/gemma-4-26b-a4b-it';
const MAX_OUTPUT_TOKENS = 300;
/** An answer takes one to six seconds; now and then a call hangs and a second one gets through. */
const TIMEOUT_MS = 9_000;
const ATTEMPTS = 2;

export interface ModelRequest {
  /** Names the expected answer. */
  name: string;
  system: string;
  user: string;
  schema: Record<string, unknown>;
}

/** Newer models answer like a chat completion and older ones with a bare `response`. */
function answerOf(result: unknown): unknown {
  if (!isRecord(result)) return null;
  const choice: unknown = Array.isArray(result.choices) ? result.choices[0] : null;
  const message = isRecord(choice) ? choice.message : null;
  return isRecord(message) ? message.content : result.response;
}

async function tryModel(ai: Ai, { name, system, user, schema }: ModelRequest): Promise<unknown> {
  try {
    const result: unknown = await ai.run(
      AI_MODEL,
      {
        messages: [
          { role: 'system', content: system },
          { role: 'user', content: user },
        ],
        max_completion_tokens: MAX_OUTPUT_TOKENS,
        temperature: 0.4,
        chat_template_kwargs: { enable_thinking: false },
        response_format: { type: 'json_schema', json_schema: { name, schema, strict: true } },
      },
      { signal: AbortSignal.timeout(TIMEOUT_MS) },
    );
    const answer = answerOf(result);
    return typeof answer === 'string' ? (JSON.parse(answer) as unknown) : answer;
  } catch (error) {
    console.error({ event: 'ai_failed', name, error: error instanceof Error ? error.name : 'Unknown' });
    return null;
  }
}

/** Asks for JSON that fits the schema. The answer is untrusted; null means there was none that could be read. */
export async function askModel(ai: Ai, request: ModelRequest): Promise<unknown> {
  for (let attempt = 0; attempt < ATTEMPTS; attempt++) {
    const answer = await tryModel(ai, request);
    if (answer) return answer;
  }
  return null;
}
