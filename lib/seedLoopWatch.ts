import type { MotelyItem, MotelyJamlyzerSeedResult } from 'motely-wasm';
import {
  decodeItem,
  decodeJokerEnumName,
  decodeTagName,
} from './motelySprites';

export interface LoopWatchFind {
  label: string;
  ante: number;
  location: string;
  kind: 'joker' | 'spectral' | 'tag' | 'soul';
}

const WATCH_JOKERS = new Set([
  'Diet Cola',
  'Oops! All 6s',
  'Blueprint',
  'Brainstorm',
  'Showman',
  'Perkeo',
]);

const WATCH_SPECTRALS = new Set(['Ankh']);
const WATCH_TAGS = new Set(['Negative Tag']);

export function isLoopLandmarkName(name: string): boolean {
  return WATCH_JOKERS.has(name) || WATCH_SPECTRALS.has(name);
}

function pushFind(finds: LoopWatchFind[], find: LoopWatchFind) {
  finds.push(find);
}

function classifyShopOrPackCard(name: string): LoopWatchFind['kind'] | null {
  if (WATCH_JOKERS.has(name)) return 'joker';
  if (WATCH_SPECTRALS.has(name)) return 'spectral';
  return null;
}

/** Scan a seed for Nat's Blueprint-loop finds (0-based slots). */
export function scanLoopFinds(
  result: MotelyJamlyzerSeedResult,
  shopByAnte: Record<number, MotelyItem[]>
): LoopWatchFind[] {
  const finds: LoopWatchFind[] = [];

  for (const leg of result.legendaryOrder) {
    pushFind(finds, {
      label: `Soul → ${decodeJokerEnumName(leg.joker)}`,
      ante: leg.ante,
      location: `soul pack slot ${leg.packSlot}`,
      kind: 'soul',
    });
  }

  for (const a of result.antes) {
    if (a.ante < 0) continue;

    const smallTag = decodeTagName(a.smallBlindTag);
    const bigTag = decodeTagName(a.bigBlindTag);
    if (WATCH_TAGS.has(smallTag)) {
      pushFind(finds, {
        label: smallTag,
        ante: a.ante,
        location: 'small blind tag',
        kind: 'tag',
      });
    }
    if (WATCH_TAGS.has(bigTag)) {
      pushFind(finds, {
        label: bigTag,
        ante: a.ante,
        location: 'big blind tag',
        kind: 'tag',
      });
    }

    const shopList = shopByAnte[a.ante] ?? a.shopItems;
    shopList.forEach((it, idx) => {
      const name = decodeItem(it).name;
      const kind = classifyShopOrPackCard(name);
      if (!kind) return;
      pushFind(finds, {
        label: name,
        ante: a.ante,
        location: `shop slot ${idx}`,
        kind,
      });
    });

    a.packs.forEach((pk, pIdx) => {
      pk.items.forEach((it, cIdx) => {
        const name = decodeItem(it).name;
        // The Soul is already covered via legendaryOrder with the real legendary name.
        if (name === 'The Soul') return;
        const kind = classifyShopOrPackCard(name);
        if (!kind) return;
        pushFind(finds, {
          label: name,
          ante: a.ante,
          location: `pack slot ${pIdx} card ${cIdx}`,
          kind,
        });
      });
    });
  }

  finds.sort(
    (x, y) =>
      x.ante - y.ante || x.label.localeCompare(y.label) || x.location.localeCompare(y.location)
  );
  return finds;
}
