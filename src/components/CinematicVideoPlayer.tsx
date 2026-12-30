import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertCircle,
  ExternalLink,
  Film,
  Loader2,
  Maximize2,
  Pause,
  Play,
  RotateCcw,
  Settings2,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { isValidThumbnailUrl, parseVideoSource } from '../lib/videoUtils';

interface CinematicVideoPlayerProps {
  videoUrl?: string;
  thumbnailUrl?: string;
  backdropImage: string;
  title: string;
  accentTheme?: 'before' | 'after';
  startTimeSeconds?: number;
  endTimeSeconds?: number;
  clipLabel?: string;
  emptyHeading?: string;
  emptySubtext?: string;
  onConfigureClick?: () => void;
  className?: string;
}

export const CinematicVideoPlayer: React.FC<CinematicVideoPlayerProps> = ({
  videoUrl = '',
  thumbnailUrl = '',
  backdropImage,
  title,
  accentTheme = 'after',
  startTimeSeconds = 0,
  endTimeSeconds,
  clipLabel,
  emptyHeading = 'Awaiting video link',
  emptySubtext = 'This widescreen slot is ready for a YouTube, Shorts, or direct MP4 URL.',
  onConfigureClick,
  className = '',
}) => {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const hasSeekedRef = useRef(false);
  const hitEndRef = useRef(false);

  const [activated, setActivated] = useState(false);
  const [loading, setLoading] = useState(false);
  const [hasError, setHasError] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [thumbFailed, setThumbFailed] = useState(false);
  const [backdropFailed, setBackdropFailed] = useState(false);

  const parsed = useMemo(
    () => parseVideoSource(videoUrl, { autoplay: activated, muted: false, loop: false }),
    [videoUrl, activated]
  );

  // Reset player state cleanly whenever the configured URL or chapter changes
  useEffect(() => {
    setActivated(false);
    setLoading(false);
    setHasError(false);
    setIsPlaying(false);
    setThumbFailed(false);
    hasSeekedRef.current = false;
    hitEndRef.current = false;
  }, [videoUrl, startTimeSeconds, endTimeSeconds]);

  const effectiveThumb = useMemo(() => {
    if (!thumbFailed) {
      if (thumbnailUrl && isValidThumbnailUrl(thumbnailUrl)) return thumbnailUrl.trim();
      if (parsed.autoThumbnailUrl) return parsed.autoThumbnailUrl;
    }
    return backdropFailed ? '' : backdropImage;
  }, [thumbFailed, thumbnailUrl, parsed.autoThumbnailUrl, backdropFailed, backdropImage]);

  const accentGlow =
    accentTheme === 'after'
      ? 'bg-gradient-to-br from-[#12D9FF] to-[#8B5CF6] text-[#030612] shadow-[0_0_32px_rgba(139,92,246,0.45)]'
      : 'bg-[#38BDF8] text-[#030612] shadow-[0_0_28px_rgba(56,189,248,0.4)]';

  const cornerBorderColor =
    accentTheme === 'after' ? 'border-[#8B5CF6]/70' : 'border-[#38BDF8]/65';

  const handleActivate = () => {
    if (parsed.playbackKind === 'empty') return;
    setHasError(false);
    setLoading(true);
    hasSeekedRef.current = false;
    hitEndRef.current = false;
    setActivated(true);
  };

  const handleRetry = () => {
    setHasError(false);
    setLoading(true);
    if (parsed.playbackKind === 'video' && videoRef.current) {
      videoRef.current.load();
      videoRef.current.play().catch(() => {
        setLoading(false);
      });
    } else {
      setActivated(false);
      window.setTimeout(() => setActivated(true), 40);
    }
  };

  const handleTogglePlayPause = () => {
    const el = videoRef.current;
    if (!el) return;
    if (el.paused) {
      el.play().catch(() => {
        setHasError(true);
        setLoading(false);
      });
    } else {
      el.pause();
    }
  };

  const handleToggleMute = () => {
    const el = videoRef.current;
    if (!el) return;
    el.muted = !el.muted;
    setIsMuted(el.muted);
  };

  const handleFullscreen = () => {
    const target =
      parsed.playbackKind === 'video' ? videoRef.current || containerRef.current : containerRef.current;
    if (!target) return;
    if (document.fullscreenElement) {
      document.exitFullscreen().catch(() => {});
    } else if (target.requestFullscreen) {
      target.requestFullscreen().catch(() => {});
    }
  };

  return (
    <div
      ref={containerRef}
      className={`relative aspect-video w-full overflow-hidden rounded-xl bg-[#030612] border border-white/10 ${className}`}
    >
      {/* Subtle anime-inspired corner brackets */}
      <span
        aria-hidden="true"
        className={`pointer-events-none absolute top-2.5 left-2.5 w-3.5 h-3.5 border-t border-l ${cornerBorderColor} z-20`}
      />
      <span
        aria-hidden="true"
        className={`pointer-events-none absolute top-2.5 right-2.5 w-3.5 h-3.5 border-t border-r ${cornerBorderColor} z-20`}
      />
      <span
        aria-hidden="true"
        className={`pointer-events-none absolute bottom-2.5 left-2.5 w-3.5 h-3.5 border-b border-l ${cornerBorderColor} z-20`}
      />
      <span
        aria-hidden="true"
        className={`pointer-events-none absolute bottom-2.5 right-2.5 w-3.5 h-3.5 border-b border-r ${cornerBorderColor} z-20`}
      />

      {/* EMPTY SLOT STATE (No video URL configured yet) */}
      {parsed.playbackKind === 'empty' && (
        <div className="relative w-full h-full flex flex-col items-center justify-center text-center px-6 py-8">
          {!backdropFailed && (
            <img
              src={backdropImage}
              alt={`${title} atmospheric backdrop`}
              loading="lazy"
              referrerPolicy="no-referrer"
              onError={() => setBackdropFailed(true)}
              className="absolute inset-0 w-full h-full object-cover opacity-50"
            />
          )}
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-gradient-to-t from-[#030612]/92 via-[#030612]/62 to-[#030612]/72"
          />
          <div
            aria-hidden="true"
            className={`absolute inset-0 ${
              accentTheme === 'after'
                ? 'bg-[radial-gradient(circle_at_50%_45%,rgba(139,92,246,0.16),transparent_62%)]'
                : 'bg-[radial-gradient(circle_at_50%_45%,rgba(56,189,248,0.12),transparent_62%)]'
            }`}
          />

          <div className="relative z-10 flex flex-col items-center max-w-sm space-y-3">
            <div className="w-12 h-12 rounded-xl bg-[#070E24]/80 border border-white/15 backdrop-blur-sm flex items-center justify-center">
              <Film
                className={`w-5 h-5 ${
                  accentTheme === 'after' ? 'text-[#A78BFA]' : 'text-[#38BDF8]'
                }`}
              />
            </div>
            <div className="space-y-1">
              <p className="text-sm sm:text-base font-semibold text-white tracking-tight">
                {emptyHeading}
              </p>
              <p className="text-xs text-slate-300/85 leading-relaxed">
                {emptySubtext}
              </p>
            </div>
            {onConfigureClick && (
              <button
                type="button"
                onClick={onConfigureClick}
                className="mt-1 inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-white/10 hover:bg-white/18 border border-white/20 text-xs font-semibold text-white backdrop-blur-sm transition-colors cursor-pointer"
              >
                <Settings2 className="w-3.5 h-3.5" />
                Configure Video URL
              </button>
            )}
          </div>
        </div>
      )}

      {/* POPULATED SLOT — LAZY CLICK-TO-PLAY STAGE */}
      {parsed.playbackKind !== 'empty' && !activated && (
        <button
          type="button"
          onClick={handleActivate}
          aria-label={`Play ${title}`}
          className="group relative w-full h-full flex flex-col items-center justify-center overflow-hidden bg-[#030612] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#12D9FF]"
        >
          {effectiveThumb && (
            <img
              src={effectiveThumb}
              alt={title}
              loading="lazy"
              referrerPolicy="no-referrer"
              onError={() => setThumbFailed(true)}
              className="absolute inset-0 w-full h-full object-cover opacity-78 transition-transform duration-500 ease-out group-hover:scale-105"
            />
          )}
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-gradient-to-t from-[#030612]/90 via-[#030612]/38 to-[#030612]/55"
          />

          <div className="relative z-10 flex flex-col items-center gap-3 px-6">
            <span
              className={`w-16 h-16 sm:w-18 sm:h-18 rounded-full flex items-center justify-center transition-transform duration-200 group-hover:scale-110 ${accentGlow}`}
            >
              <Play className="w-7 h-7 sm:w-8 sm:h-8 ml-1 fill-current" />
            </span>
            <span className="text-xs font-medium tracking-wide text-slate-200">
              {clipLabel ? `${parsed.label} · ${clipLabel}` : `${parsed.label} · Click to play`}
            </span>
          </div>
        </button>
      )}

      {/* ACTIVE IFRAME EMBED (YouTube / Shorts / Vimeo / Loom / Dailymotion / Google Drive) */}
      {parsed.playbackKind === 'iframe' && activated && !hasError && (
        <div className="relative w-full h-full bg-black">
          <iframe
            key={parsed.src}
            src={parsed.src}
            title={title}
            loading="lazy"
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share; fullscreen"
            allowFullScreen
            referrerPolicy="strict-origin-when-cross-origin"
            onLoad={() => setLoading(false)}
            onError={() => {
              setLoading(false);
              setHasError(true);
            }}
            className="w-full h-full border-0 block"
          />

          {loading && (
            <div className="absolute inset-0 bg-[#030612]/80 flex flex-col items-center justify-center gap-2 text-slate-200 text-xs pointer-events-none">
              <Loader2 className="w-6 h-6 animate-spin text-[#12D9FF]" />
              <span>Loading video player...</span>
            </div>
          )}

          <div className="absolute top-3 right-3 z-20 flex items-center gap-1.5 opacity-90 hover:opacity-100">
            <button
              type="button"
              onClick={handleFullscreen}
              aria-label="Toggle fullscreen"
              className="w-8 h-8 rounded-lg bg-[#030612]/80 border border-white/15 text-white hover:border-[#12D9FF] flex items-center justify-center backdrop-blur-sm transition-colors cursor-pointer"
            >
              <Maximize2 className="w-3.5 h-3.5" />
            </button>
            <a
              href={parsed.originalUrl}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Open video in new tab"
              className="w-8 h-8 rounded-lg bg-[#030612]/80 border border-white/15 text-white hover:border-[#12D9FF] flex items-center justify-center backdrop-blur-sm transition-colors"
            >
              <ExternalLink className="w-3.5 h-3.5" />
            </a>
          </div>
        </div>
      )}

      {/* ACTIVE DIRECT HTML5 VIDEO PLAYER (MP4 / WebM / OGG / MOV) */}
      {parsed.playbackKind === 'video' && activated && !hasError && (
        <div className="relative w-full h-full bg-black group">
          <video
            key={parsed.src}
            ref={videoRef}
            src={parsed.src}
            poster={effectiveThumb || undefined}
            controls
            playsInline
            muted={isMuted}
            preload="metadata"
            autoPlay
            onLoadedMetadata={(e) => {
              if (!hasSeekedRef.current && startTimeSeconds > 0) {
                hasSeekedRef.current = true;
                try {
                  e.currentTarget.currentTime = startTimeSeconds;
                } catch {
                  // Ignore if browser rejects seek before buffer ready
                }
              }
            }}
            onTimeUpdate={(e) => {
              if (
                endTimeSeconds !== undefined &&
                !hitEndRef.current &&
                e.currentTarget.currentTime >= endTimeSeconds
              ) {
                hitEndRef.current = true;
                e.currentTarget.pause();
                setIsPlaying(false);
              }
            }}
            onLoadStart={() => setLoading(true)}
            onWaiting={() => setLoading(true)}
            onCanPlay={() => setLoading(false)}
            onPlaying={() => {
              setLoading(false);
              setIsPlaying(true);
            }}
            onPause={() => setIsPlaying(false)}
            onEnded={() => setIsPlaying(false)}
            onError={() => {
              setLoading(false);
              setHasError(true);
            }}
            className="w-full h-full object-contain block"
          >
            Your browser does not support embedded video playback.
          </video>

          {loading && (
            <div className="absolute inset-0 bg-[#030612]/65 flex flex-col items-center justify-center gap-2 text-slate-200 text-xs pointer-events-none">
              <Loader2 className="w-6 h-6 animate-spin text-[#12D9FF]" />
              <span>Buffering video...</span>
            </div>
          )}

          {/* Subtle quick controls overlay for play/pause, mute, fullscreen */}
          <div className="absolute top-3 right-3 z-20 flex items-center gap-1.5">
            <button
              type="button"
              onClick={handleTogglePlayPause}
              aria-label={isPlaying ? 'Pause video' : 'Play video'}
              className="w-8 h-8 rounded-lg bg-[#030612]/80 border border-white/15 text-white hover:border-[#12D9FF] flex items-center justify-center backdrop-blur-sm transition-colors cursor-pointer"
            >
              {isPlaying ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5 ml-0.5" />}
            </button>
            <button
              type="button"
              onClick={handleToggleMute}
              aria-label={isMuted ? 'Unmute video' : 'Mute video'}
              className="w-8 h-8 rounded-lg bg-[#030612]/80 border border-white/15 text-white hover:border-[#12D9FF] flex items-center justify-center backdrop-blur-sm transition-colors cursor-pointer"
            >
              {isMuted ? <VolumeX className="w-3.5 h-3.5" /> : <Volume2 className="w-3.5 h-3.5" />}
            </button>
            <button
              type="button"
              onClick={handleFullscreen}
              aria-label="Toggle fullscreen"
              className="w-8 h-8 rounded-lg bg-[#030612]/80 border border-white/15 text-white hover:border-[#12D9FF] flex items-center justify-center backdrop-blur-sm transition-colors cursor-pointer"
            >
              <Maximize2 className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      )}

      {/* GRACEFUL ERROR FALLBACK */}
      {hasError && parsed.playbackKind !== 'empty' && (
        <div className="w-full h-full flex flex-col items-center justify-center bg-[#060B1E] px-6 text-center space-y-3">
          <AlertCircle className="w-7 h-7 text-amber-400" />
          <div className="space-y-1 max-w-sm">
            <p className="text-sm font-semibold text-white">Unable to play this video inline</p>
            <p className="text-xs text-slate-300/80 leading-relaxed">
              The host may block embedding or use an unsupported codec. Retry playback or open the link directly.
            </p>
          </div>
          <div className="flex flex-wrap items-center justify-center gap-2 pt-1">
            <button
              type="button"
              onClick={handleRetry}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-white/10 hover:bg-white/20 border border-white/20 text-xs font-semibold text-white transition-colors cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              Retry
            </button>
            <a
              href={parsed.originalUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#12D9FF] text-[#030612] text-xs font-semibold hover:bg-[#3CE1FF] transition-colors"
            >
              Open Video Link
              <ExternalLink className="w-3.5 h-3.5" />
            </a>
          </div>
        </div>
      )}
    </div>
  );
};
