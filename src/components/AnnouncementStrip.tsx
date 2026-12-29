import React, { useState } from 'react';
import { Pause, Play } from 'lucide-react';
import { useCms } from '../lib/cmsContext';
import { RouteKey } from './Header';

interface AnnouncementStripProps {
  onNavigate?: (route: RouteKey) => void;
}

export const AnnouncementStrip: React.FC<AnnouncementStripProps> = ({ onNavigate }) => {
  const { announcements, stripSettingsConfig } = useCms();
  const [paused, setPaused] = useState(false);

  if (!stripSettingsConfig.enabled) return null;

  const visibleMessages = announcements.filter(
    (a) => a.enabled && a.status === 'published' && a.text.trim().length > 0
  );
  if (visibleMessages.length === 0) return null;

  const speed = stripSettingsConfig.speedPreset || 'slow';

  const handleLinkClick = (url?: string) => {
    if (!url || !onNavigate) return;
    const normalized = url.trim().replace(/^#\/?/, '').toLowerCase();
    const validRoutes: RouteKey[] = [
      'home',
      'modules',
      'workflows',
      'platform',
      'regulations',
      'demo',
      'pricing',
      'case-studies',
      'about',
      'contact',
      'admin',
    ];
    if (validRoutes.includes(normalized as RouteKey)) {
      onNavigate(normalized as RouteKey);
    }
  };

  const renderGroup = (suffix: string) => (
    <div
      key={suffix}
      className="flex items-center shrink-0"
      aria-hidden={suffix === 'dup' ? true : undefined}
    >
      {visibleMessages.map((item) => (
        <span
          key={`${item.id}-${suffix}`}
          className="inline-flex items-center gap-5 px-5 text-[11px] font-medium tracking-[0.09em] text-white whitespace-nowrap"
        >
          {item.linkUrl && item.linkUrl.trim().startsWith('#') ? (
            <button
              type="button"
              onClick={() => handleLinkClick(item.linkUrl)}
              className="hover:text-[#12D9FF] transition-colors cursor-pointer whitespace-nowrap"
            >
              {item.text}
            </button>
          ) : item.linkUrl && /^https:\/\//i.test(item.linkUrl.trim()) ? (
            <a
              href={item.linkUrl.trim()}
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-[#12D9FF] transition-colors whitespace-nowrap"
            >
              {item.text}
            </a>
          ) : (
            <span>{item.text}</span>
          )}
          <span aria-hidden="true" className="text-[#12D9FF]">
            •
          </span>
        </span>
      ))}
    </div>
  );

  return (
    <div
      role="region"
      aria-label="TAQVION HMS announcements"
      className="taqvion-marquee-wrapper relative z-40 bg-[#020B2D] text-white border-b border-white/10"
    >
      <div className="flex items-center h-9">
        <div className="flex-1 overflow-hidden">
          <div
            className="taqvion-marquee-track"
            data-speed={speed}
            data-paused={paused ? 'true' : 'false'}
          >
            {renderGroup('main')}
            {renderGroup('dup')}
          </div>
        </div>

        <button
          type="button"
          onClick={() => setPaused((p) => !p)}
          aria-pressed={paused}
          aria-label={paused ? 'Resume announcement strip' : 'Pause announcement strip'}
          className="shrink-0 h-9 px-3 flex items-center gap-1.5 text-[11px] font-medium text-[#EAF5FB]/85 hover:text-[#12D9FF] bg-[#020B2D] border-l border-white/12 transition-colors cursor-pointer"
        >
          {paused ? (
            <>
              <Play className="w-3 h-3 fill-current" />
              <span className="hidden sm:inline">Play</span>
            </>
          ) : (
            <>
              <Pause className="w-3 h-3" />
              <span className="hidden sm:inline">Pause</span>
            </>
          )}
        </button>
      </div>
    </div>
  );
};
