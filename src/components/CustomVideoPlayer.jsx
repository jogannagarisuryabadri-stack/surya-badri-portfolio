import { useEffect, useRef, useState } from 'react';
import { Maximize, Minimize } from 'lucide-react';
import { parseVideoSource } from '../utils/videoHelpers';

/**
 * Reusable responsive video player supporting:
 * 1. Direct MP4 sources with native HTML5 video controls + automatic Google Drive preview fallback on error
 * 2. Google Drive `/preview`, YouTube, and Vimeo responsive iframe embeds
 */
export default function CustomVideoPlayer({
  videoUrl,
  posterUrl,
  title,
  aspectRatio = '16:9',
  autoPlay = false,
  immersive = false,
}) {
  const containerRef = useRef(null);
  const videoRef = useRef(null);

  const source = parseVideoSource(videoUrl);
  const isVertical = aspectRatio === '9:16';

  const [useFallbackEmbed, setUseFallbackEmbed] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);

  useEffect(() => {
    setUseFallbackEmbed(false);
    const vid = videoRef.current;

    if (vid && source.type === 'native' && autoPlay) {
      vid.play().catch(() => {
        // Retry muted if browser policy rejects unmuted autoplay
        vid.muted = true;
        vid.play().catch(() => {});
      });
    }

    return () => {
      if (vid) {
        vid.pause();
      }
    };
  }, [videoUrl, autoPlay, source.type]);

  useEffect(() => {
    const onFsChange = () => {
      setIsFullscreen(Boolean(document.fullscreenElement));
    };
    document.addEventListener('fullscreenchange', onFsChange);
    return () => document.removeEventListener('fullscreenchange', onFsChange);
  }, []);

  const toggleFullscreen = async () => {
    const el = containerRef.current;
    if (!el) return;
    try {
      if (!document.fullscreenElement) {
        await el.requestFullscreen();
      } else {
        await document.exitFullscreen();
      }
    } catch {
      if (videoRef.current?.webkitEnterFullscreen) {
        videoRef.current.webkitEnterFullscreen();
      }
    }
  };

  // Fit the 16:9 player within the modal stage in both dimensions.
  const sizeClass = immersive
    ? 'aspect-video w-[min(100cqw,calc(100cqh*16/9))]'
    : isVertical
      ? 'mx-auto aspect-[9/16] max-h-[72vh] w-full max-w-[380px]'
      : 'aspect-video w-full';

  const activeEmbedSrc =
    useFallbackEmbed && source.fallbackEmbedSrc ? source.fallbackEmbedSrc : source.src;
  const renderIframe = source.type === 'embed' || (useFallbackEmbed && Boolean(source.fallbackEmbedSrc));

  return (
    <div
      ref={containerRef}
      className={`group relative overflow-hidden rounded-sm border border-white/10 bg-[#050507] shadow-[0_24px_80px_rgba(0,0,0,0.85)] ${sizeClass} ${
        isFullscreen ? '!h-screen !max-h-screen !w-screen !max-w-none !rounded-none !border-0' : ''
      }`}
    >
      {renderIframe ? (
        <iframe
          key={activeEmbedSrc}
          src={activeEmbedSrc}
          title={title}
          allow="autoplay; fullscreen; picture-in-picture; encrypted-media"
          referrerPolicy="strict-origin-when-cross-origin"
          allowFullScreen
          loading="lazy"
          className="block h-full w-full border-0"
        />
      ) : (
        <video
          key={source.src}
          ref={videoRef}
          src={source.src}
          poster={posterUrl}
          controls
          playsInline
          preload="metadata"
          autoPlay={autoPlay}
          onError={() => {
            if (source.fallbackEmbedSrc) {
              setUseFallbackEmbed(true);
            }
          }}
          className="h-full w-full bg-black object-contain"
        />
      )}

      {/* Optional container fullscreen control for iframes / wrapper */}
      {renderIframe && (
        <button
          type="button"
          onClick={toggleFullscreen}
          aria-label={isFullscreen ? 'Exit fullscreen' : 'Enter fullscreen'}
          className="absolute right-3 bottom-3 z-20 flex h-8 w-8 cursor-pointer items-center justify-center rounded-sm border border-white/15 bg-[#080808]/80 text-zinc-200 opacity-0 backdrop-blur-md transition-opacity group-hover:opacity-100 hover:border-[#7F011F] hover:text-[#F5EBD0] focus:opacity-100"
        >
          {isFullscreen ? (
            <Minimize className="h-4 w-4" />
          ) : (
            <Maximize className="h-4 w-4" />
          )}
        </button>
      )}
    </div>
  );
}
