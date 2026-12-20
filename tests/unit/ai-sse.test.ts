import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { chatEvents, parseChatData, sseData } from '../../src/lib/ai/sse.ts';
import { classifyHttp, maskKeys, defaultModel, pickModels } from '../../src/lib/ai/openrouter.ts';

const stream = (chunks: string[]) => {
  const enc = new TextEncoder();
  return new ReadableStream<Uint8Array>({
    start(c) {
      for (const s of chunks) c.enqueue(enc.encode(s));
      c.close();
    },
  });
};
const collect = async <T>(g: AsyncGenerator<T>) => {
  const out: T[] = [];
  for await (const v of g) out.push(v);
  return out;
};
const delta = (t: string) => `data: ${JSON.stringify({ choices: [{ delta: { content: t } }] })}`;

describe('SSE', () => {
  it('joins lines split across reads, handles CRLF and comments', async () => {
    const body = stream([': OPENROUTER PROCESSING\r\n\r\n', delta('안').slice(0, 20), `${delta('안').slice(20)}\r\n\r\n`, `${delta('녕')}\n\ndata: [DONE]\n\n`]);
    assert.deepEqual(await collect(chatEvents(body)), [
      { type: 'delta', text: '안' },
      { type: 'delta', text: '녕' },
      { type: 'done' },
    ]);
  });

  it('does not split a multibyte character between reads', async () => {
    const bytes = new TextEncoder().encode(`${delta('한')}\n`);
    const cut = bytes.length - 6;
    const body = new ReadableStream<Uint8Array>({
      start(c) {
        c.enqueue(bytes.slice(0, cut));
        c.enqueue(bytes.slice(cut));
        c.close();
      },
    });
    assert.deepEqual(await collect(chatEvents(body)), [{ type: 'delta', text: '한' }]);
  });

  it('reads a final line without a newline', async () => {
    assert.deepEqual(await collect(sseData(stream(['data: x']))), ['x']);
  });

  it('skips reasoning-only deltas and reports mid-stream errors', async () => {
    assert.equal(parseChatData('{"choices":[{"delta":{"content":"","reasoning":"hmm"}}]}'), null);
    assert.equal(parseChatData('not json'), null);
    assert.deepEqual(parseChatData('{"error":{"message":"Provider disconnected"},"choices":[{"finish_reason":"error"}]}'), {
      type: 'error',
      message: 'Provider disconnected',
    });
    const body = stream([`${delta('a')}\n`, 'data: {"error":{"message":"boom"}}\n', `${delta('never')}\n`]);
    assert.deepEqual(await collect(chatEvents(body)), [{ type: 'delta', text: 'a' }, { type: 'error', message: 'boom' }]);
  });
});

describe('OpenRouter helpers', () => {
  it('maps HTTP failures to visitor actions', () => {
    assert.equal(classifyHttp(401).kind, 'auth');
    assert.equal(classifyHttp(402).kind, 'credits');
    assert.equal(classifyHttp(403).kind, 'budget');
    const r = classifyHttp(429, '12');
    assert.equal(r.kind, 'rate');
    assert.match(r.message, /12초/);
    assert.equal(classifyHttp(500).message, 'OpenRouter 오류(500). 잠시 뒤 다시 시도한다.');
    assert.equal(maskKeys('bad key sk-or-v1-abc_DEF-123 here'), 'bad key [키] here');
  });

  it('picks priced text aliases and a default that exists', () => {
    const m = (id: string, prompt: string, completion: string, out = ['text']) => ({
      id, name: id, pricing: { prompt, completion }, architecture: { input_modalities: ['text'], output_modalities: out },
    });
    const list = pickModels([
      m('~anthropic/claude-haiku-latest', '0.0000001', '0.0000005'),
      m('~unbiased/pareto-latest', '-1', '-1'),
      m('~x/img-latest', '0.1', '0.1', ['image']),
      m('~x/y-latest:tee', '0.1', '0.1'),
      m('plain/model', '0.1', '0.1'),
    ]);
    assert.deepEqual(list.map((x) => x.id), ['~anthropic/claude-haiku-latest']);
    assert.equal(defaultModel(list, null), '~anthropic/claude-haiku-latest');
    assert.equal(defaultModel(list, 'gone/model'), '~anthropic/claude-haiku-latest');
    assert.equal(defaultModel(list, '~anthropic/claude-haiku-latest'), '~anthropic/claude-haiku-latest');
  });
});
