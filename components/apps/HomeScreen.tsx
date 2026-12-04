/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */
import React from 'react';
import { MotelyItemType } from 'motely-wasm';
import { DesktopItem } from '../../types';
import { getItemSpriteCell } from '../../lib/motelySprites';

interface HomeScreenProps {
  items: (DesktopItem | null)[];
  onLaunch: (item: DesktopItem) => void;
  openIds?: string[];
}

const APP_SPRITE_OVERRIDES: Record<string, number> = {
  'wee-joker': MotelyItemType.WeeJoker,
  'jaml-searcher': MotelyItemType.Blueprint,
};

export const HomeScreen: React.FC<HomeScreenProps> = ({ items, onLaunch, openIds = [] }) => {
  return (
    <div className="h-full w-full px-6 sm:px-8 pt-14 pb-10 grid grid-cols-[repeat(auto-fill,minmax(124px,1fr))] gap-x-5 gap-y-6 content-start justify-items-center overflow-y-auto overscroll-y-contain">
      {items.map((item, index) => {
        if (!item) {
          return <div key={`gap-${index}`} className="w-28 h-[8.5rem]" />;
        }

        const spriteType = item.appId ? APP_SPRITE_OVERRIDES[item.appId] : undefined;
        const sprite = spriteType !== undefined ? getItemSpriteCell(spriteType) : null;
        const isRunning = openIds.includes(item.id);
        const cardW = 82;
        const cardH = Math.round(cardW * (95 / 71));

        return (
          <button
            key={item.id}
            onClick={() => onLaunch(item)}
            className="group flex flex-col items-center justify-start gap-2.5 w-[124px] px-2 py-2.5 rounded-[10px] transition-all duration-150 cursor-pointer hover:bg-white/[0.04] focus-visible:outline-2 focus-visible:outline-[#f5b841] focus-visible:outline-offset-2"
            title={item.name}
          >
            <div
              className={`relative rounded-[8px] flex items-center justify-center border-[3px] border-[#b9c2d2] border-b-[#6f7987] shadow-[0_5px_0_rgba(0,0,0,0.72)] group-hover:-translate-y-1.5 group-hover:rotate-[-1.5deg] group-hover:scale-[1.04] group-hover:shadow-[0_9px_0_rgba(0,0,0,0.58)] group-active:translate-y-0 group-active:scale-[0.99] group-active:shadow-[0_2px_0_rgba(0,0,0,0.7)] transition-all duration-200 ease-[cubic-bezier(0.34,1.56,0.64,1)] overflow-hidden ${
                sprite ? 'bg-[#1b272a]' : item.bgColor || 'bg-[#36494d]'
              }`}
              style={{ width: cardW, height: cardH }}
            >
              {sprite ? (
                <div
                  style={{
                    width: cardW,
                    height: cardH,
                    backgroundImage: `url(${sprite.src})`,
                    backgroundSize: `${cardW * sprite.cols}px ${cardH * sprite.rows}px`,
                    backgroundPosition: `-${sprite.x * cardW}px -${sprite.y * cardH}px`,
                    backgroundRepeat: 'no-repeat',
                    imageRendering: 'pixelated',
                  }}
                />
              ) : (
                <item.icon className="w-10 h-10 text-white relative z-10 drop-shadow-[0_2px_4px_rgba(0,0,0,0.45)]" />
              )}
              <div className="absolute inset-0 bg-[linear-gradient(135deg,rgba(255,255,255,0.22)_0%,transparent_46%)] pointer-events-none" />
              <div className="absolute inset-x-0 bottom-0 h-5 bg-gradient-to-t from-black/15 to-transparent pointer-events-none" />
              {isRunning && (
                <span
                  aria-label="Running"
                  className="absolute -right-1.5 -top-1.5 h-3.5 w-3.5 rounded-full border-2 border-[#182426] bg-[#f5b841] shadow-[0_0_0_2px_rgba(245,184,65,0.25),0_1px_2px_rgba(0,0,0,0.5)]"
                />
              )}
            </div>

            <span className="w-full min-h-[44px] px-1.5 py-1 rounded-[6px] border border-white/10 bg-[#182426]/72 text-[15px] leading-tight text-white text-center uppercase tracking-[0.08em] shadow-[0_2px_0_rgba(0,0,0,0.55)] [text-shadow:1px_1px_0_rgba(0,0,0,0.95)] group-hover:border-[#f5b841]/70 group-hover:text-[#f5b841] transition-colors flex items-center justify-center">
              {item.name}
            </span>
          </button>
        );
      })}
    </div>
  );
};