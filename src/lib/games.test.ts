import test from 'node:test';
import assert from 'node:assert/strict';
import {
  canFlipCard,
  createMemoryDeck,
  isMatchingPair,
  isMemoryWon,
} from './memoryGame';
import {
  checkCatchCollision,
  clampBasketX,
  createFallingItem,
  evaluateCatcherOutcome,
  CATCHER_TARGET_SCORE,
} from './catcherGame';

test('memory deck creates pairs and validates matching & victory', () => {
  const deck = createMemoryDeck(
    [
      { pairId: 'parque', title: 'Parque Urbano', src: '/p.jpg' },
      { pairId: 'ria', title: 'La Ría', src: '/r.jpg' },
    ],
    () => 0.5
  );
  assert.equal(deck.length, 4);
  assert.equal(canFlipCard(deck, 'parque-a', []), true);
  assert.equal(canFlipCard(deck, 'parque-a', ['parque-a']), false);
  assert.equal(canFlipCard(deck, 'ria-a', ['parque-a', 'parque-b']), false);
  assert.equal(isMatchingPair(deck, 'parque-a', 'parque-b'), true);
  assert.equal(isMatchingPair(deck, 'parque-a', 'ria-a'), false);
  assert.equal(isMemoryWon(deck), false);
  assert.equal(
    isMemoryWon(deck.map((c) => ({ ...c, matched: true }))),
    true
  );
});

test('catcher helpers clamp basket bounds, detect catches, and evaluate outcomes', () => {
  assert.ok(clampBasketX(-1) > 0);
  assert.ok(clampBasketX(2) < 1);

  const item = createFallingItem(1, () => 0.8);
  assert.equal(item.kind, 'mate');

  const hitItem = { ...item, x: 0.5, y: 0.86 };
  assert.equal(checkCatchCollision(hitItem, 0.5), true);
  assert.equal(checkCatchCollision(hitItem, 0.1), false);

  assert.equal(evaluateCatcherOutcome(3, 2), 'playing');
  assert.equal(evaluateCatcherOutcome(CATCHER_TARGET_SCORE, 1), 'victory');
  assert.equal(evaluateCatcherOutcome(2, 0), 'defeat');
});
