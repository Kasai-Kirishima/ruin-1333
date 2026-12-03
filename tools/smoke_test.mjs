import assert from 'node:assert/strict';
import { NPCS, RESOURCES, QUESTS, getRegion, isBlocked, isWater, getClock } from '../src/world.js';
import { freshState, loadSaved } from '../src/state.js';

// Core locations must be connected by the same walkable tile field.
assert.equal(getRegion(3, 7), 'Луга Сантилии');
assert.equal(getRegion(33, 7), 'Деревня Миртар');
assert.equal(getRegion(-15, 7), 'Лес Сантилии');
assert.equal(getRegion(48, 7), 'Река Кулан');
assert.equal(getRegion(53, 8), 'Берега Кулана');
for (let x = -36; x <= 45; x++) assert.equal(isBlocked(x, 7), false, `Main road blocked at ${x},7`);
for (let x = 46; x <= 50; x++) assert.equal(isWater(x, 7), false, `Bridge is not walkable at ${x},7`);
assert.equal(isWater(48, 6), true, 'River must block crossing away from the bridge');

// Every quest NPC and every objective marker is reachable from the starting area.
const queue = [[3, 7]], seen = new Set(['3,7']);
while (queue.length) {
  const [x, y] = queue.shift();
  for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
    const nx = x + dx, ny = y + dy, key = `${nx},${ny}`;
    if (!seen.has(key) && Math.abs(nx - 3) < 100 && Math.abs(ny - 7) < 50 && !isBlocked(nx, ny)) {
      seen.add(key); queue.push([nx, ny]);
    }
  }
}
for (const target of [...NPCS, ...RESOURCES]) assert.ok(seen.has(`${target.x},${target.y}`), `Unreachable: ${target.name || target.id}`);
assert.equal(Object.keys(QUESTS).length, 6);
assert.deepEqual(getClock(1), { day: 1, hour: 8 });
assert.deepEqual(getClock(9), { day: 2, hour: 0 });
const fresh = freshState();
assert.equal(fresh.world.quests.roadside.status, 'inactive');

// Backward compatibility with a save made by the first alpha prototype.
const oldSave = { character: { name: 'Old Hero', inventory: [], stats: {} }, world: { x: 4, y: 7, quest: 'Разбойники на тракте', questDone: false, metIgnat: true } };
globalThis.localStorage = { getItem: () => JSON.stringify(oldSave) };
const migrated = loadSaved();
assert.equal(migrated.world.quests.roadside.status, 'active');
assert.ok(Array.isArray(migrated.world.collected));

console.log(`Ruins 1333 smoke test passed: ${Object.keys(QUESTS).length} quests, ${NPCS.length} NPCs, ${RESOURCES.length} resources; all marked locations reachable.`);
