import test from 'node:test';
import assert from 'node:assert/strict';
import {
  createCurisForZone,
  createInitialCuris,
  pickRandomQuote,
  spawnCuri,
  stepCuri,
} from './sandbox';

test('initial sandbox includes curis in Parque Urbano, La Ría, Casas, and El Arbolito', () => {
  const curis = createInitialCuris();
  const zones = new Set(curis.map((c) => c.zone));
  assert.ok(zones.has('parque'));
  assert.ok(zones.has('ria'));
  assert.ok(zones.has('casas'));
  assert.ok(zones.has('arbolito'));
  assert.ok(curis.some((c) => c.role === 'jugando'));
  assert.ok(curis.some((c) => c.role === 'charlando'));
  assert.ok(curis.some((c) => c.role === 'tomando-sol'));
  assert.ok(curis.some((c) => c.role === 'arbolito'));
});

test('createCurisForZone grounds street-view doodle characters near sidewalk', () => {
  for (const zone of ['parque', 'ria', 'casas', 'arbolito'] as const) {
    const list = createCurisForZone(zone);
    assert.ok(list.length >= 3);
    assert.ok(list.every((c) => c.zone === zone && c.y >= 0.7 && c.y <= 0.88));
  }
});

test('spawnCuri clamps bounds and assigns quote', () => {
  const spawned = spawnCuri('mateando', 1.5, -0.2, 42, () => 0.1);
  assert.ok(spawned.x <= 0.94);
  assert.ok(spawned.y >= 0.18);
  assert.ok(spawned.quote.length > 0);
  assert.equal(typeof pickRandomQuote('pinguino', () => 0), 'string');
});

test('stepCuri moves character, applies hop gravity, and respects custom vertical bounds', () => {
  const initial = spawnCuri('jugando', 0.94, 0.5, 1, () => 0.8);
  const next = stepCuri({ ...initial, vx: 0.5, vy: -2 }, 0.2, 20, { minY: 0.55, maxY: 0.9 });
  assert.ok(next.x <= 0.95);
  assert.ok(next.y >= 0.55);
  assert.ok(next.hopOffset <= 0);
});
