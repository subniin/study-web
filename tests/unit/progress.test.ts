import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  CORRUPT_BACKUP_KEY,
  STORAGE_KEY,
  emptyProgress,
  exportJson,
  load,
  openStore,
  parseImport,
  save,
  setWrong,
  toggleComplete,
  type StorageLike,
} from '../../src/lib/progress.ts';

function memoryStorage(initial: Record<string, string> = {}): StorageLike & { data: Record<string, string> } {
  const data = { ...initial };
  return {
    data,
    getItem: (k) => data[k] ?? null,
    setItem: (k, v) => {
      data[k] = v;
    },
  };
}

describe('progress mutations', () => {
  it('completion is an explicit toggle', () => {
    const a = toggleComplete(emptyProgress(), 'os/01');
    assert.ok('os/01' in a.completed);
    assert.ok(!('os/01' in toggleComplete(a, 'os/01').completed));
  });
  it('wrong ids are added once and removed when answered right', () => {
    let p = setWrong(emptyProgress(), 'q1', true);
    p = setWrong(p, 'q1', true);
    assert.deepEqual(p.wrong, ['q1']);
    assert.deepEqual(setWrong(p, 'q1', false).wrong, []);
  });
});

describe('load and recovery', () => {
  it('starts empty with no notice when nothing is stored', () => {
    const r = load(memoryStorage());
    assert.deepEqual(r.progress, emptyProgress());
    assert.equal(r.notice, null);
  });
  it('recovers from corrupt JSON, keeps the raw text aside', () => {
    const s = memoryStorage({ [STORAGE_KEY]: '{not json' });
    const r = load(s);
    assert.equal(r.notice, 'recovered');
    assert.deepEqual(r.progress, emptyProgress());
    assert.equal(s.data[CORRUPT_BACKUP_KEY], '{not json');
    assert.equal(load(s).notice, null);
  });
  it('recovers from valid JSON with the wrong shape', () => {
    const s = memoryStorage({ [STORAGE_KEY]: JSON.stringify({ version: 1, completed: [], last: null, wrong: [] }) });
    assert.equal(load(s).notice, 'recovered');
  });
  it('reports unavailable storage and keeps working in memory', () => {
    assert.equal(load(null).notice, 'unavailable');
    const store = openStore(null);
    store.update((p) => toggleComplete(p, 'os/01'));
    assert.ok('os/01' in store.progress.completed);
    assert.equal(store.notice, 'unavailable');
  });
  it('flags a storage that throws on write', () => {
    const s: StorageLike = {
      getItem: () => null,
      setItem: () => {
        throw new Error('quota');
      },
    };
    assert.equal(save(s, emptyProgress()), false);
    const store = openStore(s);
    store.update((p) => toggleComplete(p, 'os/01'));
    assert.equal(store.notice, 'unavailable');
  });
  it('two store instances do not overwrite each other', () => {
    const s = memoryStorage();
    const a = openStore(s);
    const b = openStore(s);
    a.update((p) => toggleComplete(p, 'os/01'));
    b.update((p) => setWrong(p, 'q1', true));
    assert.ok('os/01' in a.progress.completed);
    assert.deepEqual(a.progress.wrong, ['q1']);
  });
});

describe('import', () => {
  it('round-trips an export', () => {
    const p = toggleComplete(setWrong(emptyProgress(), 'q1', true), 'os/01');
    const r = parseImport(exportJson(p));
    assert.ok(r.ok);
    assert.deepEqual(r.ok && r.progress, p);
  });
  it('rejects invalid input', () => {
    for (const text of ['nope', '[]', '{"version":2,"completed":{},"last":null,"wrong":[]}', '{"version":1}']) {
      assert.equal(parseImport(text).ok, false, text);
    }
  });
  it('a rejected import leaves stored progress untouched', () => {
    const s = memoryStorage();
    const store = openStore(s);
    store.update((p) => toggleComplete(p, 'os/01'));
    const before = s.data[STORAGE_KEY];
    const r = parseImport('{"version":1,"completed":{"x":1},"last":null,"wrong":[]}');
    if (r.ok) store.replace(r.progress);
    assert.equal(r.ok, false);
    assert.equal(s.data[STORAGE_KEY], before);
  });
});
