/** Server-sent events from OpenRouter chat completions. No DOM. */
export type ChatEvent =
  | { type: 'delta'; text: string }
  | { type: 'error'; message: string }
  | { type: 'done' };

/**
 * Yields the payload of each `data:` line. Handles lines split across reads, CRLF,
 * and skips `:` comments (OpenRouter sends ": OPENROUTER PROCESSING" as keep-alive).
 */
export async function* sseData(body: ReadableStream<Uint8Array>): AsyncGenerator<string> {
  const reader = body.getReader();
  const decoder = new TextDecoder();
  let buf = '';
  try {
    for (;;) {
      const { done, value } = await reader.read();
      buf += decoder.decode(value, { stream: !done });
      const lines = buf.split(/\r\n|\n|\r/);
      buf = done ? '' : lines.pop()!;
      for (const line of lines) {
        if (line.startsWith('data:')) yield line.slice(5).trimStart();
      }
      if (done) {
        return;
      }
    }
  } finally {
    await reader.cancel().catch(() => {});
  }
}

/** One `data:` payload to a ChatEvent. Reasoning-only deltas and unparsable lines give null. */
export function parseChatData(data: string): ChatEvent | null {
  if (data === '[DONE]') return { type: 'done' };
  let j: any;
  try {
    j = JSON.parse(data);
  } catch {
    return null;
  }
  // Mid-stream failures arrive inside a normal 200 stream.
  if (j?.error) return { type: 'error', message: String(j.error.message ?? j.error.code ?? 'error') };
  const choice = j?.choices?.[0];
  if (choice?.finish_reason === 'error') return { type: 'error', message: 'error' };
  const text = choice?.delta?.content;
  return typeof text === 'string' && text ? { type: 'delta', text } : null;
}

export async function* chatEvents(body: ReadableStream<Uint8Array>): AsyncGenerator<ChatEvent> {
  for await (const data of sseData(body)) {
    const ev = parseChatData(data);
    if (!ev) continue;
    yield ev;
    if (ev.type !== 'delta') return;
  }
}
