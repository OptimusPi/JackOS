import React, { useMemo } from 'react';
import type { JamlFilter } from 'motely-wasm/jaml';
import type { MotelyJamlyzerSeedResult, MotelyItem } from 'motely-wasm';
import { BalPanel } from '../balatro-ui';
import { buildAnteDescriptors, summarizeErraticDeck } from '../../lib/buildAnteDescriptors';
import { evaluateFilterOnSeed } from '../../lib/jamlModel';
import { scanLoopFinds } from '../../lib/seedLoopWatch';

export interface SeedFindsProps {
  activeFilter: JamlFilter | null;
  result: MotelyJamlyzerSeedResult;
  shopByAnte: Record<number, MotelyItem[]>;
  onJump?: (ante: number) => void;
}

interface FindRow {
  ante: number;
  label: string;
  location: string;
}

const LOOP_RANK = [
  'perkeo',
  'ankh',
  'diet cola',
  'negative tag',
  'oops',
  'blueprint',
  'brainstorm',
  'showman',
];

function loopRank(label: string): number {
  const lower = label.toLowerCase();
  if (lower.startsWith('soul')) return -1;
  const idx = LOOP_RANK.findIndex((name) => lower.includes(name));
  return idx === -1 ? 50 : idx;
}

function isLoopTarget(label: string): boolean {
  return loopRank(label) < 50;
}

function shortLocation(location: string): string {
  const pack = location.match(/^pack slot (\d+) card (\d+)/i);
  if (pack) return `pack ${pack[1]}.${pack[2]}`;
  return location
    .replace(/^soul pack slot /i, 'soul ')
    .replace(/^shop slot /i, 'shop ')
    .replace(/\s+/g, ' ')
    .trim();
}

function groupFinds(finds: FindRow[]): [string, FindRow[]][] {
  const groups = new Map<string, FindRow[]>();
  for (const find of finds) {
    const list = groups.get(find.label) ?? [];
    list.push(find);
    groups.set(find.label, list);
  }
  return Array.from(groups.entries());
}

function glanceFinds(finds: FindRow[]): { shown: FindRow[]; extra: number } {
  const primary = finds.filter((find) => /shop|pack|soul|blind tag/i.test(find.location));
  const rest = finds.filter((find) => !/shop|pack|soul|blind tag/i.test(find.location));
  const ordered = [...primary, ...rest];
  return { shown: ordered.slice(0, 3), extra: Math.max(0, ordered.length - 3) };
}

const FindLines: React.FC<{
  groups: [string, FindRow[]][];
  nameClass: string;
  onJump?: (ante: number) => void;
}> = ({ groups, nameClass, onJump }) => (
  <ul className="flex flex-col gap-1">
    {groups.map(([label, finds]) => {
      const { shown, extra } = glanceFinds(finds);
      return (
        <li key={label} className="text-[12px] leading-snug">
          <span className={`font-semibold ${nameClass}`}>{label}</span>
          {shown.map((find, idx) => (
            <button
              key={`${find.ante}-${find.location}-${idx}`}
              type="button"
              title={`Ante ${find.ante} · ${find.location}`}
              onClick={() => onJump?.(find.ante)}
              className="text-[#c7dcd3] hover:text-white cursor-pointer"
            >
              {idx === 0 ? ' ' : ' · '}A{find.ante} {shortLocation(find.location)}
            </button>
          ))}
          {extra > 0 && <span className="text-[#8aa0a4]"> +{extra}</span>}
        </li>
      );
    })}
  </ul>
);

/** One line per loop find or YAML find. Locations stay 0-based. */
export const SeedFinds: React.FC<SeedFindsProps> = ({
  activeFilter,
  result,
  shopByAnte,
  onJump,
}) => {
  const loopGroups = useMemo(() => {
    const finds = scanLoopFinds(result, shopByAnte).map((find) => ({
      ante: find.ante,
      label: find.label,
      location: find.location,
    }));
    return groupFinds(finds).sort(
      (a, b) => loopRank(a[0]) - loopRank(b[0]) || a[1][0].ante - b[1][0].ante
    );
  }, [result, shopByAnte]);

  const yamlGroups = useMemo(() => {
    if (!activeFilter) return { watched: [] as [string, FindRow[]][], otherCount: 0 };
    const antes = buildAnteDescriptors(result, shopByAnte);
    const evalResult = evaluateFilterOnSeed(activeFilter, antes, summarizeErraticDeck(result));
    const finds: FindRow[] = [];
    for (const [anteKey, matches] of Object.entries(evalResult.matchesByAnte)) {
      const ante = Number(anteKey);
      for (const match of matches) {
        if (match.section !== 'should') continue;
        finds.push({ ante, label: match.targetText, location: match.location });
      }
    }
    finds.sort((a, b) => a.ante - b.ante || a.label.localeCompare(b.label));
    const grouped = groupFinds(finds);
    const watched = grouped.filter(([label]) => isLoopTarget(label));
    const otherCount = grouped
      .filter(([label]) => !isLoopTarget(label))
      .reduce((sum, [, rows]) => sum + rows.length, 0);
    return { watched, otherCount };
  }, [activeFilter, result, shopByAnte]);

  return (
    <div className="flex flex-col gap-2">
      <BalPanel variant="inset" title="Loop" className="bg-[#182426]/80">
        {loopGroups.length === 0 ? (
          <p className="text-[12px] text-[var(--j-text-muted)]">None in this scan.</p>
        ) : (
          <FindLines groups={loopGroups} nameClass="text-[#7be0b4]" onJump={onJump} />
        )}
      </BalPanel>

      {activeFilter && (
        <BalPanel variant="inset" title="Finds" className="bg-[#182426]/80">
          {yamlGroups.watched.length === 0 && yamlGroups.otherCount === 0 ? (
            <p className="text-[12px] text-[var(--j-text-muted)]">None.</p>
          ) : (
            <>
              {yamlGroups.watched.length > 0 && (
                <FindLines groups={yamlGroups.watched} nameClass="text-[#f5b841]" onJump={onJump} />
              )}
              {yamlGroups.otherCount > 0 && (
                <p className="text-[12px] text-[var(--j-text-muted)] mt-1">
                  {yamlGroups.otherCount === 1
                    ? '1 other find.'
                    : `${yamlGroups.otherCount} other finds.`}
                </p>
              )}
            </>
          )}
        </BalPanel>
      )}
    </div>
  );
};
