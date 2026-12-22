import test from 'node:test';
import assert from 'node:assert/strict';
import {
  claimPrize,
  createInitialProgress,
  getDiscreetLabel,
  isSurpriseUnlocked,
  markGameCompleted,
  sanitizeProgress,
  shouldShowDiscreetCounter,
} from './progress';

test('starts completely discreet with counter hidden at 0/3', () => {
  const state = createInitialProgress();
  assert.equal(shouldShowDiscreetCounter(state), false);
  assert.equal(isSurpriseUnlocked(state), false);
  assert.equal(getDiscreetLabel(state), '0/3');
});

test('advances uniquely through 1/3, 2/3, and 3/3 and triggers surprise only on 3rd unique game', () => {
  let state = createInitialProgress();

  const first = markGameCompleted(state, 'memory');
  assert.equal(first.newlyCompleted, true);
  assert.equal(first.justUnlockedSurprise, false);
  state = first.state;
  assert.equal(shouldShowDiscreetCounter(state), true);
  assert.equal(getDiscreetLabel(state), '1/3');

  // Replaying same game does not advance counter
  const replayFirst = markGameCompleted(state, 'memory');
  assert.equal(replayFirst.newlyCompleted, false);
  assert.equal(getDiscreetLabel(replayFirst.state), '1/3');

  const second = markGameCompleted(state, 'trivia');
  assert.equal(second.newlyCompleted, true);
  assert.equal(second.justUnlockedSurprise, false);
  state = second.state;
  assert.equal(getDiscreetLabel(state), '2/3');
  assert.equal(isSurpriseUnlocked(state), false);

  const third = markGameCompleted(state, 'catcher');
  assert.equal(third.newlyCompleted, true);
  assert.equal(third.justUnlockedSurprise, true);
  state = third.state;
  assert.equal(getDiscreetLabel(state), '3/3');
  assert.equal(isSurpriseUnlocked(state), true);
});

test('claimPrize awards 1000 coins only after unlock and prevents double coin credit', () => {
  const locked = createInitialProgress();
  assert.equal(claimPrize(locked, 'coins', 'Sofía').coins, 0);

  let unlocked = markGameCompleted(locked, 'memory').state;
  unlocked = markGameCompleted(unlocked, 'trivia').state;
  unlocked = markGameCompleted(unlocked, 'catcher').state;

  const claimed = claimPrize(unlocked, 'coins', '  Sofía  ', 'TEST');
  assert.equal(claimed.claimedPrize, 'coins');
  assert.equal(claimed.winnerName, 'Sofía');
  assert.equal(claimed.coins, 1000);
  assert.ok(claimed.voucherCode?.startsWith('RG-'));

  const reclaimed = claimPrize(claimed, 'coins', 'Sofía', 'TEST');
  assert.equal(reclaimed.coins, 1000);
});

test('sanitizeProgress deduplicates and ignores invalid game ids', () => {
  const sanitized = sanitizeProgress({
    completedGames: ['memory', 'memory', 'invalid', 'trivia'],
    coins: 500,
    claimedPrize: 'unknown-prize',
  });
  assert.deepEqual(sanitized.completedGames, ['memory', 'trivia']);
  assert.equal(sanitized.coins, 500);
  assert.equal(sanitized.claimedPrize, null);
});
