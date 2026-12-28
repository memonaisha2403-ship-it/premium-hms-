import React, { useEffect, useRef, useState } from 'react';
import { Maximize2, Monitor, Play, X } from 'lucide-react';
import { PITCH_VIDEO_URL } from '../data/hmsData';
import { useCms } from '../lib/cmsContext';

interface VideoCardItem {
  id: string;
  index: string;
  title: string;
  description: string;
  category: string;
  videoUrl: string;
  thumbnailUrl?: string;
  startTime: number;
  badgeLabel: string;
  isFullFilm?: boolean;
}

const DEFAULT_SHOWCASE_SLOTS: VideoCardItem[] = [
  {
    id: 'product-intro',
    index: '01',
    title: 'TAQVION HMS — Official Product Introduction',
    description: 'Full narrated overview film introducing the connected hospital management software platform.',
    category: 'Product Overview',
    videoUrl: PITCH_VIDEO_URL,
    startTime: 0,
    badgeLabel: '1:53 · Official Film',
    isFullFilm: true,
  },
  {
    id: 'before-after',
    index: '02',
    title: 'Before HMS vs After TAQVION HMS',
    description: 'Contrasting fragmented manual registers with structured digital workflows.',
    category: 'Transformation',
    videoUrl: PITCH_VIDEO_URL,
    startTime: 10,
    badgeLabel: 'Chapter · 0:10',
  },
  {
    id: 'connected-platform',
    index: '03',
    title: 'One Platform. Connected Departments.',
    description: 'How reception, doctors, lab, pharmacy, wards, and billing share structured records.',
    category: 'Platform',
    videoUrl: PITCH_VIDEO_URL,
    startTime: 28,
    badgeLabel: 'Chapter · 0:28',
  },
  {
    id: 'reception-demo',
    index: '04',
    title: 'Reception & Patient Registration',
    description: 'Digital registration, patient identifiers, token queues, and appointment booking.',
    category: 'Reception',
    videoUrl: PITCH_VIDEO_URL,
    startTime: 44,
    badgeLabel: 'Chapter · 0:44',
  },
  {
    id: 'doctor-demo',
    index: '05',
    title: 'Doctor EMR Workspace',
    description: 'Structured clinical documentation, visit history context, and e-prescriptions.',
    category: 'Doctor',
    videoUrl: PITCH_VIDEO_URL,
    startTime: 52,
    badgeLabel: 'Chapter · 0:52',
  },
  {
    id: 'lab-pharmacy-demo',
    index: '06',
    title: 'Laboratory & Pharmacy Workflows',
    description: 'Barcode sample references, lab reporting, dispensing queues, and batch awareness.',
    category: 'Diagnostics',
    videoUrl: PITCH_VIDEO_URL,
    startTime: 60,
    badgeLabel: 'Chapter · 1:00',
  },
  {
    id: 'billing-demo',
    index: '07',
    title: 'Hospital Billing & Operations',
    description: 'Unified OPD/IPD, pharmacy, and laboratory billing visibility for management.',
    category: 'Billing',
    videoUrl: PITCH_VIDEO_URL,
    startTime: 79,
    badgeLabel: 'Chapter · 1:19',
  },
];

export const VideoShowcaseGallery: React.FC = () => {
  const { videoItems } = useCms();
  const [selected, setSelected] = useState<VideoCardItem | null>(null);
  const modalVideoRef = useRef<HTMLVideoElement | null>(null);

  const cards: VideoCardItem[] =
    videoItems.length > 0
      ? videoItems
          .filter((v) => v.status === 'published')
          .map((v, i) => ({
            id: v.id,
            index: String(i + 1).padStart(2, '0'),
            title: v.title,
            description: v.description || '',
            category: v.category,
            videoUrl: v.videoUrl || PITCH_VIDEO_URL,
            thumbnailUrl: v.thumbnailUrl,
            startTime: v.startTimeSeconds || 0,
            badgeLabel: v.durationLabel || (v.startTimeSeconds ? `Chapter · ${v.startTimeSeconds}s` : 'Official Video'),
            isFullFilm: i === 0,
          }))
      : DEFAULT_SHOWCASE_SLOTS;

  useEffect(() => {
    if (!selected) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setSelected(null);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [selected]);

  useEffect(() => {
    if (!selected || !modalVideoRef.current) return;
    const video = modalVideoRef.current;

    const seekAndPlay = () => {
      try {
        video.currentTime = selected.startTime;
      } catch {
        // Ignore seek before metadata loaded
      }
      video.play().catch(() => {});
    };

    if (video.readyState >= 1) {
      seekAndPlay();
    } else {
      video.addEventListener('loadedmetadata', seekAndPlay, { once: true });
      return () => video.removeEventListener('loadedmetadata', seekAndPlay);
    }
  }, [selected]);

  const handleFullscreen = () => {
    const el = modalVideoRef.current;
    if (el && el.requestFullscreen) {
      el.requestFullscreen().catch(() => {});
    }
  };

  return (
    <section
      id="video-showcase"
      className="py-20 lg:py-28 bg-[#020B2D] text-white border-y border-white/10"
    >
      <div className="max-w-7xl mx-auto px-6">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
          <div className="max-w-3xl space-y-3">
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#12D9FF]">
              Product Video Showcase
            </p>
            <h2 className="text-3xl sm:text-4xl font-bold tracking-tight text-white">
              Watch TAQVION HMS in action.
            </h2>
            <p className="text-sm sm:text-base text-[#EAF5FB]/75 leading-relaxed">
              Play the complete 1:53 product film or jump directly to department chapters. Videos and thumbnails are editable anytime from the Founder Admin Panel.
            </p>
          </div>
          <span className="text-xs text-[#EAF5FB]/60 whitespace-nowrap shrink-0">
            Official uploaded MP4 · 1:53
          </span>
        </div>

        {/* Clean dark-navy software card grid (zero hospital building stock photos) */}
        <div className="mt-12 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {cards.map((card) => (
            <button
              key={card.id}
              type="button"
              onClick={() => setSelected(card)}
              className={`group text-left rounded-2xl overflow-hidden border bg-[#102746]/55 transition-colors cursor-pointer flex flex-col ${
                card.isFullFilm
                  ? 'sm:col-span-2 lg:col-span-2 border-[#12D9FF]/45 hover:border-[#12D9FF]'
                  : 'border-white/12 hover:border-[#12D9FF]/60'
              }`}
            >
              <div className="relative aspect-video w-full overflow-hidden bg-[#061538]">
                {card.thumbnailUrl ? (
                  <img
                    src={card.thumbnailUrl}
                    alt={card.title}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover opacity-85 transition-transform duration-500 group-hover:scale-105"
                  />
                ) : (
                  <div className="w-full h-full navy-grid-pattern flex flex-col items-center justify-center p-6 text-center bg-gradient-to-br from-[#020B2D] via-[#0B224A] to-[#102746]">
                    <div className="rounded-xl border border-white/12 bg-[#020B2D]/75 px-4 py-3 flex items-center gap-3">
                      <Monitor className="w-5 h-5 text-[#12D9FF]" />
                      <div className="text-left">
                        <p className="text-[11px] font-mono text-[#12D9FF]">
                          {card.category}
                        </p>
                        <p className="text-xs font-semibold text-white">
                          TAQVION HMS Software Walkthrough
                        </p>
                      </div>
                    </div>
                  </div>
                )}

                <div
                  aria-hidden="true"
                  className="absolute inset-0 bg-gradient-to-t from-[#020B2D]/85 via-transparent to-[#020B2D]/30"
                />

                {/* Original logo corner mark */}
                <div className="absolute top-3.5 left-3.5 flex items-center gap-2 px-2.5 py-1.5 rounded-lg bg-[#020B2D]/85 border border-white/15">
                  <img
                    src="/assets/aistudio/logo_9b419a5f.jpeg"
                    alt="TAQVION logo"
                    className="w-4 h-4 rounded object-cover"
                  />
                  <span className="text-[11px] font-semibold text-white">
                    TAQVION HMS
                  </span>
                </div>

                <span className="absolute top-3.5 right-3.5 text-[11px] font-mono tabular-nums text-[#EAF5FB] px-2.5 py-1 rounded-md bg-[#020B2D]/85 border border-white/15">
                  {card.badgeLabel}
                </span>

                <div className="absolute inset-0 flex items-center justify-center">
                  <span className="inline-flex items-center justify-center w-14 h-14 rounded-full bg-[#12D9FF] text-[#020B2D] shadow-lg transition-transform duration-200 group-hover:scale-110">
                    <Play className="w-5 h-5 fill-current ml-0.5" />
                  </span>
                </div>
              </div>

              <div className="p-5 space-y-1.5">
                <p className="text-xs text-[#12D9FF] font-medium">
                  {card.index} · {card.category}
                </p>
                <h3 className="text-base font-bold text-white group-hover:text-[#EAF5FB] transition-colors">
                  {card.title}
                </h3>
                <p className="text-xs sm:text-sm text-[#EAF5FB]/70 leading-relaxed">
                  {card.description}
                </p>
              </div>
            </button>
          ))}
        </div>
      </div>

      {/* Modal Player */}
      {selected && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={selected.title}
          onClick={() => setSelected(null)}
          className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-8 bg-[#020B2D]/92"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-5xl rounded-2xl overflow-hidden border border-[#12D9FF]/35 bg-[#061538] shadow-2xl"
          >
            <div className="flex items-center justify-between gap-4 px-5 py-3.5 border-b border-white/10 bg-[#020B2D]">
              <div className="min-w-0">
                <p className="text-[11px] font-mono text-[#12D9FF]">
                  {selected.badgeLabel}
                </p>
                <h3 className="text-sm sm:text-base font-semibold text-white truncate">
                  {selected.title}
                </h3>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={handleFullscreen}
                  aria-label="Fullscreen video"
                  className="inline-flex items-center justify-center w-9 h-9 rounded-lg border border-white/15 text-[#EAF5FB] hover:border-[#12D9FF] cursor-pointer"
                >
                  <Maximize2 className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => setSelected(null)}
                  aria-label="Close video modal"
                  className="inline-flex items-center justify-center w-9 h-9 rounded-lg border border-white/15 text-[#EAF5FB] hover:border-[#12D9FF] cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>
            <div className="relative aspect-video bg-black">
              <video
                ref={modalVideoRef}
                src={selected.videoUrl}
                poster={selected.thumbnailUrl}
                controls
                playsInline
                preload="metadata"
                className="w-full h-full object-contain"
              />
            </div>
          </div>
        </div>
      )}
    </section>
  );
};
