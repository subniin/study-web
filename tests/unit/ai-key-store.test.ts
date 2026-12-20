import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  clearKey, getKey, getModel, hasPending, keySettingsUrl, savePending, setKey, setModel, takePending,
} from '../../src/lib/ai/key-store.ts';

const memory = () => {
  const m = new Map<string, string>();
  return {
    getItem: (k: string) => m.get(k) ?? null,
    setItem: (k: string, v: string) => void m.set(k, v),
    removeItem: (k: string) => void m.delete(k),
    all: () => [...m.entries()],
  };
};

describe('key store', () => {
  it('stores and removes the key, keeping the model choice', () => {
    const s = memory();
    assert.equal(getKey(s), null);
    assert.equal(setKey(s, 'sk-1'), true);
    setModel(s, 'm/x');
    assert.equal(getKey(s), 'sk-1');
    clearKey(s);
    assert.equal(getKey(s), null);
    assert.equal(getModel(s), 'm/x');
    assert.equal(s.all().some(([, v]) => v.includes('sk-1')), false);
  });

  it('survives blocked storage', () => {
    const blocked = {
      getItem: () => { throw new Error('denied'); },
      setItem: () => { throw new Error('denied'); },
      removeItem: () => { throw new Error('denied'); },
    };
    assert.equal(getKey(blocked), null);
    assert.equal(setKey(blocked, 'k'), false);
    clearKey(blocked);
  });

  it('uses a pending login once, and not after 10 minutes', () => {
    const s = memory();
    savePending(s, { verifier: 'v', state: 's', returnTo: '/a/' }, 1000);
    assert.equal(hasPending(s), true);
    assert.equal(takePending(s, 2000)?.verifier, 'v');
    assert.equal(takePending(s, 2000), null);
    savePending(s, { verifier: 'v', state: 's', returnTo: '/a/' }, 1000);
    assert.equal(takePending(s, 1000 + 11 * 60_000), null);
    assert.equal(hasPending(s), false);
  });

  it('links to the key settings page by SHA-256 hex', async () => {
    const url = await keySettingsUrl('abc');
    assert.equal(url, 'https://openrouter.ai/keys/ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad');
  });
});
