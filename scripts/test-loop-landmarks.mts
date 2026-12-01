import assert from 'node:assert/strict';
import fs from 'node:fs';
import bootsharp from 'motely-wasm';
import {
  JamlConfigLoader,
  MotelyItemType,
  MotelyJamlyzer,
  MotelyJoker,
  MotelyLuck,
  MotelyTag,
} from 'motely-wasm';
import {
  buildAnteRangeInclusive,
  jamlyzerEventRolls,
  shopDepthToSlots,
} from '../lib/jamlyzerConfig.ts';

function presetYaml(): string {
  const src = fs.readFileSync(new URL('../lib/motelySprites.ts', import.meta.url), 'utf8');
  const start = src.indexOf("id: 'nat-blueprint-loop'");
  const yamlStart = src.indexOf('yaml: `', start);
  const yamlEnd = src.indexOf('`,', yamlStart);
  assert.ok(start >= 0 && yamlStart > start && yamlEnd > yamlStart, 'preset yaml block');
  return src.slice(yamlStart + 'yaml: `'.length, yamlEnd);
}

await bootsharp.boot();

const yaml = presetYaml();
const check = JamlConfigLoader.check(yaml);
assert.ok(check == null || check === '', check || 'preset yaml loads');

const maxAnte = 16;
const cfg = JamlConfigLoader.fromJaml(
  JSON.stringify({
    deck: 'Ghost',
    stake: 'White',
    seeds: ['EFPEEOX5'],
    should: [{ joker: 'Any', antes: buildAnteRangeInclusive(maxAnte) }],
  })
);
const list = MotelyJamlyzer.analyze(
  cfg,
  jamlyzerEventRolls(maxAnte),
  shopDepthToSlots('deep'),
  { luck: MotelyLuck.X1, jokers: new Int32Array(0), vouchers: new Int32Array(0) }
);
const result = list[0];
assert.ok(result);
const antes = result.antes.map((a) => a.ante);
assert.deepEqual(antes[0], 0);
assert.ok(antes.includes(16), antes.join(','));

const J = MotelyJoker as unknown as Record<number, string>;
const T = MotelyItemType as unknown as Record<number, string>;
const Tag = MotelyTag as unknown as Record<number, string>;
const nameOf = (it: { type: number; joker?: number }) =>
  it.joker != null && J[it.joker] ? J[it.joker] : T[it.type] ?? '';

const leg = result.legendaryOrder.find((l) => l.ante === 1);
assert.ok(leg, 'ante 1 soul');
assert.equal(J[leg.joker], 'Perkeo');
assert.equal(leg.packSlot, 1);

const ante8 = result.antes.find((a) => a.ante === 8)!;
assert.ok(ante8.shopItems.length >= 36, `ante 8 slots ${ante8.shopItems.length}`);
const colaPack = ante8.packs.some((pk, pIdx) =>
  pk.items.some((it, cIdx) => nameOf(it) === 'DietCola' && pIdx === 5 && cIdx === 0)
);
assert.ok(colaPack, 'Diet Cola ante 8 pack slot 5 card 0');

const ante9 = result.antes.find((a) => a.ante === 9)!;
assert.equal(nameOf(ante9.shopItems[31]!), 'DietCola');

const ante10 = result.antes.find((a) => a.ante === 10)!;
assert.equal(Tag[ante10.bigBlindTag], 'NegativeTag');
assert.equal(nameOf(ante10.shopItems[0]!), 'OopsAll6s');
assert.equal(nameOf(ante10.shopItems[5]!), 'OopsAll6s');

const ante12 = result.antes.find((a) => a.ante === 12)!;
assert.equal(Tag[ante12.bigBlindTag], 'NegativeTag');

const ante1 = result.antes.find((a) => a.ante === 1)!;
const ankh = ante1.packs.some((pk, pIdx) =>
  pk.items.some((it) => nameOf(it) === 'Ankh' && pIdx === 1)
);
assert.ok(ankh, 'Ankh in ante 1 pack slot 1');

console.log('EFPEEOX5 deep ante + preset YAML checks ok');
