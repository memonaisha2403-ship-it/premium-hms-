import React, { useState, useRef } from 'react';
import { MoveHorizontal } from 'lucide-react';
import { BEFORE_AFTER_ITEMS, MEDIA_ASSETS } from '../data/hmsData';
import { SafeImage } from './SafeImage';

export const BeforeAfterSlider: React.FC = () => {
  const [position, setPosition] = useState(52);
  const [activeIndex, setActiveIndex] = useState(0);
  const containerRef = useRef<HTMLDivElement>(null);

  const updateFromClientX = (clientX: number) => {
    const rect = containerRef.current?.getBoundingClientRect();
    if (!rect) return;
    const pct = ((clientX - rect.left) / rect.width) * 100;
    setPosition(Math.max(4, Math.min(96, pct)));
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.buttons !== 1 && e.pointerType === 'mouse') return;
    updateFromClientX(e.clientX);
  };

  return (
    <section className="py-24 bg-[#F5F7FA] border-y border-slate-200/80">
      <div className="max-w-7xl mx-auto px-6">
        <div className="max-w-3xl">
          <p className="text-sm font-medium text-[#007799]">
            Operational Transformation
          </p>
          <h2 className="mt-3 text-3xl sm:text-4xl font-semibold tracking-tight text-[#020B2D]">
            From Disconnected Hospital Operations to Intelligent Digital Management.
          </h2>
          <p className="mt-4 text-base text-slate-600 leading-relaxed">
            Drag the divider to compare fragmented paper-based hospital administration with structured digital workflows supported by TAQVION HMS. Results depend on each hospital’s adoption, training, and clinical operations.
          </p>
        </div>

        {/* Visual Interactive Before / After Slider */}
        <div className="mt-12 grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
          <div className="lg:col-span-7 flex flex-col">
            <div
              ref={containerRef}
              onPointerDown={(e) => {
                e.currentTarget.setPointerCapture(e.pointerId);
                updateFromClientX(e.clientX);
              }}
              onPointerMove={handlePointerMove}
              className="relative aspect-[16/10] w-full rounded-2xl overflow-hidden select-none touch-none border border-slate-200 bg-[#020B2D] cursor-ew-resize"
            >
              {/* AFTER Layer (full base) */}
              <SafeImage
                src={MEDIA_ASSETS.afterStation}
                alt="Modern digital hospital workstation representing TAQVION HMS workflows"
                className="absolute inset-0 w-full h-full object-cover"
                fallbackTitle="After TAQVION HMS"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#020B2D]/80 via-transparent to-transparent pointer-events-none" />
              <div className="absolute bottom-5 right-5 text-right pointer-events-none max-w-[46%]">
                <p className="text-xs font-medium text-[#12D9FF]">After TAQVION HMS</p>
                <p className="mt-1 text-sm font-medium text-white">
                  Centralized, role-scoped hospital operations
                </p>
              </div>

              {/* BEFORE Layer (clipped by slider position) */}
              <div
                className="absolute inset-0 overflow-hidden"
                style={{ clipPath: `inset(0 ${100 - position}% 0 0)` }}
              >
                <SafeImage
                  src={MEDIA_ASSETS.beforeDesk}
                  alt="Paper-based legacy hospital filing desk before digital workflows"
                  className="absolute inset-0 w-full h-full object-cover"
                  fallbackTitle="Before TAQVION HMS"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#020B2D]/85 via-[#020B2D]/20 to-transparent pointer-events-none" />
                <div className="absolute bottom-5 left-5 pointer-events-none max-w-[46%]">
                  <p className="text-xs font-medium text-slate-200">Before TAQVION HMS</p>
                  <p className="mt-1 text-sm font-medium text-white">
                    Manual folders, registers, and siloed desks
                  </p>
                </div>
              </div>

              {/* Divider Handle */}
              <div
                className="absolute top-0 bottom-0 w-[2px] bg-[#12D9FF] pointer-events-none"
                style={{ left: `${position}%` }}
              >
                <div className="absolute top-1/2 -translate-y-1/2 -translate-x-1/2 w-10 h-10 rounded-full bg-[#020B2D] border-2 border-[#12D9FF] text-white flex items-center justify-center shadow-lg">
                  <MoveHorizontal className="w-4 h-4" />
                </div>
              </div>
            </div>

            {/* Accessible Keyboard Slider Control */}
            <div className="mt-4 flex items-center justify-between gap-4">
              <button
                type="button"
                onClick={() => setPosition(100)}
                className={`text-xs font-medium transition-colors cursor-pointer ${
                  position > 75 ? 'text-[#020B2D]' : 'text-slate-500 hover:text-[#020B2D]'
                }`}
              >
                Focus Before
              </button>
              <input
                type="range"
                min={4}
                max={96}
                value={Math.round(position)}
                onChange={(e) => setPosition(Number(e.target.value))}
                aria-label="Compare before and after TAQVION HMS"
                className="taqvion-slider max-w-xs"
              />
              <button
                type="button"
                onClick={() => setPosition(0)}
                className={`text-xs font-medium transition-colors cursor-pointer ${
                  position < 25 ? 'text-[#007799]' : 'text-slate-500 hover:text-[#020B2D]'
                }`}
              >
                Focus After
              </button>
            </div>
          </div>

          {/* Interactive Comparison Spotlight */}
          <div className="lg:col-span-5 bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between gap-2 pb-4 border-b border-slate-100">
                <span className="text-xs font-medium text-slate-500">
                  Workflow Area {String(activeIndex + 1).padStart(2, '0')} / {String(BEFORE_AFTER_ITEMS.length).padStart(2, '0')}
                </span>
                <span className="text-xs font-medium text-[#007799]">
                  {position <= 50 ? 'Viewing Digital Workflow' : 'Comparing Legacy Workflow'}
                </span>
              </div>

              <h3 className="mt-5 text-xl font-semibold text-[#020B2D]">
                {BEFORE_AFTER_ITEMS[activeIndex].area}
              </h3>

              <div className="mt-6 space-y-5">
                <div
                  className={`p-4 rounded-xl border transition-colors ${
                    position > 50
                      ? 'bg-[#F5F7FA] border-slate-300'
                      : 'bg-white border-slate-200/80 opacity-80'
                  }`}
                >
                  <p className="text-xs font-semibold text-slate-500">Before TAQVION HMS</p>
                  <p className="mt-1.5 text-sm text-slate-700 leading-relaxed">
                    {BEFORE_AFTER_ITEMS[activeIndex].before}
                  </p>
                </div>

                <div
                  className={`p-4 rounded-xl border transition-colors ${
                    position <= 50
                      ? 'bg-[#E8FCFF]/65 border-[#12D9FF]/60'
                      : 'bg-[#F5F7FA]/60 border-slate-200/80'
                  }`}
                >
                  <p className="text-xs font-semibold text-[#007799]">After TAQVION HMS</p>
                  <p className="mt-1.5 text-sm text-[#020B2D] leading-relaxed">
                    {BEFORE_AFTER_ITEMS[activeIndex].after}
                  </p>
                </div>
              </div>
            </div>

            <div className="mt-6 pt-5 border-t border-slate-100">
              <div className="flex flex-wrap gap-1.5">
                {BEFORE_AFTER_ITEMS.map((item, idx) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setActiveIndex(idx)}
                    className={`px-2.5 py-1.5 text-xs font-medium rounded-md transition-colors cursor-pointer ${
                      idx === activeIndex
                        ? 'bg-[#020B2D] text-white'
                        : 'bg-[#F5F7FA] text-slate-600 hover:text-[#020B2D]'
                    }`}
                  >
                    {item.area.split(' ')[0]}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Full 9-row hairline comparison ledger */}
        <div className="mt-12 bg-white border border-slate-200 rounded-2xl overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse min-w-[640px]">
              <thead>
                <tr className="border-b border-slate-200 bg-[#F5F7FA]/70 text-xs font-semibold text-slate-600">
                  <th className="py-3.5 px-6 w-[22%]">Operational Area</th>
                  <th className="py-3.5 px-6 w-[39%]">Before TAQVION HMS</th>
                  <th className="py-3.5 px-6 w-[39%]">Supported With TAQVION HMS</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-sm">
                {BEFORE_AFTER_ITEMS.map((item, idx) => (
                  <tr
                    key={item.id}
                    onClick={() => setActiveIndex(idx)}
                    className={`cursor-pointer transition-colors ${
                      idx === activeIndex ? 'bg-[#E8FCFF]/35' : 'hover:bg-slate-50'
                    }`}
                  >
                    <td className="py-4 px-6 font-medium text-[#020B2D]">{item.area}</td>
                    <td className="py-4 px-6 text-slate-600">{item.before}</td>
                    <td className="py-4 px-6 text-[#020B2D]">{item.after}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </section>
  );
};
