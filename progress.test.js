import test from 'node:test';
import assert from 'node:assert/strict';
import {
  awardDaily,
  completeWorksheet,
  createInitialProgress,
  exportProgress,
  importProgress,
  levelFor,
  normalizeProgress,
  todayKey,
} from '../src/lib/progress.js';

test('daily date key uses local calendar date', () => {
  const date = new Date(2026, 11, 3, 0, 15, 0);
  assert.equal(todayKey(date), '2026-12-03');
});

test('first worksheet completion awards bounded XP and coins', () => {
  const result = completeWorksheet(createInitialProgress(), 1, 10, 10);
  assert.equal(result.firstComplete, true);
  assert.equal(result.xp, 25);
  assert.equal(result.coins, 13);
  assert.equal(result.progress.completed['1'].perfect, true);
});

test('replaying a worksheet does not farm XP or coins', () => {
  const first = completeWorksheet(createInitialProgress(), 1, 7, 10).progress;
  const replay = completeWorksheet(first, 1, 10, 10);
  assert.equal(replay.firstComplete, false);
  assert.equal(replay.xp, 0);
  assert.equal(replay.coins, 0);
  assert.equal(replay.progress.xp, first.xp);
  assert.equal(replay.progress.coins, first.coins);
  assert.equal(replay.progress.bestScores['1'], 10);
});

test('score and worksheet validation reject malformed attempts', () => {
  assert.throws(() => completeWorksheet(createInitialProgress(), 0, 1, 2));
  assert.throws(() => completeWorksheet(createInitialProgress(), 1, 3, 2));
  assert.throws(() => completeWorksheet(createInitialProgress(), 1, -1, 2));
});

test('backup round trip preserves valid progress and clamps unsafe fields', () => {
  const original = completeWorksheet(createInitialProgress(), 2, 5, 5).progress;
  original.name = 'Explorer';
  original.bookmarks = [1, 5, 121, -2, 5];
  const restored = importProgress(exportProgress(original));
  assert.equal(restored.name, 'Explorer');
  assert.deepEqual(restored.bookmarks, [1, 5]);
  assert.equal(restored.xp, original.xp);
  assert.equal(restored.coins, original.coins);
});

test('invalid or oversized backups are rejected without writing storage', () => {
  assert.throws(() => importProgress('{broken json'));
  assert.throws(() => importProgress(JSON.stringify({ version: 1, xp: -1, coins: 2 })));
  assert.throws(() => importProgress('x'.repeat(2 * 1024 * 1024 + 1)));
});

test('daily reward is granted once per local date', () => {
  const first = awardDaily(createInitialProgress());
  const second = awardDaily(first.progress);
  assert.equal(first.reward, 10);
  assert.equal(second.reward, 0);
  assert.equal(second.progress.coins, 10);
});

test('normalization rejects unsupported versions and protects numeric state', () => {
  assert.throws(() => normalizeProgress({ version: 99, xp: 0, coins: 0 }));
  assert.equal(levelFor(-100), 1);
  assert.equal(levelFor(100), 2);
});

test('local storage read/write failures do not crash the learning engine', async () => {
  const { loadProgress, saveProgress } = await import('../src/lib/progress.js');
  const original = globalThis.localStorage;
  try {
    globalThis.localStorage = {
      value: null,
      getItem() { return this.value; },
      setItem(_key, value) { this.value = value; },
    };
    const state = createInitialProgress();
    state.xp = 125;
    assert.equal(saveProgress(state), true);
    assert.equal(loadProgress().xp, 125);
    globalThis.localStorage.setItem = () => { throw new Error('quota'); };
    assert.equal(saveProgress(state), false);
  } finally {
    if (original === undefined) delete globalThis.localStorage;
    else globalThis.localStorage = original;
  }
});


test('calendar validation rejects impossible dates in imported progress', () => {
  const state = createInitialProgress();
  state.lastStudy = '2026-02-31';
  state.dailyClaim = '2026-13-01';
  const normalized = normalizeProgress(state);
  assert.equal(normalized.lastStudy, '');
  assert.equal(normalized.dailyClaim, '');
});

test('update survival preserves an existing version-1 local save', async () => {
  const { loadProgress, saveProgress } = await import('../src/lib/progress.js');
  const original = globalThis.localStorage;
  try {
    const store = new Map();
    globalThis.localStorage = {
      getItem(key) { return store.has(key) ? store.get(key) : null; },
      setItem(key, value) { store.set(key, value); },
    };
    const beforeUpdate = createInitialProgress();
    beforeUpdate.name = 'Returning Explorer';
    beforeUpdate.xp = 875;
    beforeUpdate.coins = 46;
    beforeUpdate.completed = { '1': { score: 8, total: 8, perfect: true, date: '2026-12-02' } };
    beforeUpdate.bestScores = { '1': 8 };
    beforeUpdate.owned = ['starter-compass', 'moss-cloak'];
    beforeUpdate.equipped = ['starter-compass', 'moss-cloak'];
    beforeUpdate.bookmarks = [5, 10, 115];
    beforeUpdate.lastViewedPage = 10;
    assert.equal(saveProgress(beforeUpdate), true);

    // Simulate the updated application loading the prior release's persisted v1 record.
    const afterUpdate = loadProgress();
    assert.equal(afterUpdate.name, 'Returning Explorer');
    assert.equal(afterUpdate.xp, 875);
    assert.equal(afterUpdate.coins, 46);
    assert.deepEqual(afterUpdate.completed, beforeUpdate.completed);
    assert.deepEqual(afterUpdate.bestScores, beforeUpdate.bestScores);
    assert.deepEqual(afterUpdate.owned, beforeUpdate.owned);
    assert.deepEqual(afterUpdate.equipped, beforeUpdate.equipped);
    assert.deepEqual(afterUpdate.bookmarks, beforeUpdate.bookmarks);
    assert.equal(afterUpdate.lastViewedPage, 10);
  } finally {
    if (original === undefined) delete globalThis.localStorage;
    else globalThis.localStorage = original;
  }
});
