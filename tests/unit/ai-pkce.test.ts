import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { buildAuthUrl, challengeFor, exchangeCode, parseCallback, randomToken, safeReturn } from '../../src/lib/ai/pkce.ts';

describe('PKCE', () => {
  it('matches the RFC 7636 appendix B vector', async () => {
    assert.equal(
      await challengeFor('dBjftJeZ4CVP-mB92K27uhbUJU1p1r_wW1gFWFOEjXk'),
      'E9Melhoa2OwvFrEMTJguCHaoeK1t8URWbuGJSstw-cM',
    );
  });

  it('makes unique 43-char url-safe verifiers', () => {
    const a = randomToken();
    assert.match(a, /^[A-Za-z0-9_-]{43}$/);
    assert.notEqual(a, randomToken());
  });

  it('builds the OpenRouter auth URL', async () => {
    const u = new URL(
      await buildAuthUrl({ callbackUrl: 'https://subniin.github.io/study-web/', verifier: 'v'.repeat(43), state: 's1', limitUsd: 5, expiration: '30-days' }),
    );
    assert.equal(u.origin + u.pathname, 'https://openrouter.ai/auth');
    assert.equal(u.searchParams.get('callback_url'), 'https://subniin.github.io/study-web/');
    assert.equal(u.searchParams.get('code_challenge_method'), 'S256');
    assert.equal(u.searchParams.get('code_challenge')!.length, 43);
    assert.equal(u.searchParams.get('state'), 's1');
    assert.equal(u.searchParams.get('limit'), '5');
    assert.equal(u.searchParams.get('code_challenge')!.includes('v'.repeat(10)), false);
  });

  it('accepts a callback only when state matches', () => {
    assert.deepEqual(parseCallback('?code=abc&state=s1', 's1'), { kind: 'ok', code: 'abc' });
    assert.deepEqual(parseCallback('?code=abc&state=evil', 's1'), { kind: 'bad-state' });
    assert.deepEqual(parseCallback('?code=abc', 's1'), { kind: 'bad-state' });
    assert.deepEqual(parseCallback('?code=abc&state=s1', null), { kind: 'bad-state' });
    assert.deepEqual(parseCallback('?q=1', 's1'), { kind: 'none' });
  });

  it('exchanges the code with the verifier and S256', async () => {
    let seen: { url: string; body: any } | null = null;
    const fake = (async (url: string, init: RequestInit) => {
      seen = { url, body: JSON.parse(init.body as string) };
      return new Response(JSON.stringify({ key: 'sk-or-v1-test' }), { status: 200 });
    }) as unknown as typeof fetch;
    assert.equal(await exchangeCode('c1', 'ver', fake), 'sk-or-v1-test');
    assert.equal(seen!.url, 'https://openrouter.ai/api/v1/auth/keys');
    assert.deepEqual(seen!.body, { code: 'c1', code_verifier: 'ver', code_challenge_method: 'S256' });
    const bad = (async () => new Response('{}', { status: 400 })) as unknown as typeof fetch;
    await assert.rejects(exchangeCode('c1', 'ver', bad), /exchange-400/);
  });

  it('only returns to same-origin paths under the base', () => {
    const o = 'https://subniin.github.io';
    assert.equal(safeReturn('/study-web/a/b/?x=1', o, '/study-web/'), '/study-web/a/b/?x=1');
    for (const bad of ['/\\evil.example', '//evil.example/study-web/', 'https://evil.example/study-web/', '/other/', '/study-web/\n', '/study-web/\\x', '/study-web/\u0000']) {
      assert.equal(safeReturn(bad, o, '/study-web/'), null, bad);
    }
  });
});
