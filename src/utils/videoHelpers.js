/**
 * Video URL helpers supporting:
 *  - Google Drive preview iframes (`drive.google.com/file/d/FILE_ID/preview`)
 *  - Google Drive direct MP4 stream (`drive.google.com/uc?export=download&id=FILE_ID`) with automatic `/preview` fallback
 *  - YouTube embeds (`youtube.com/embed/...`, `watch?v=...`, `youtu.be/...`)
 *  - Vimeo embeds
 *  - Local / remote MP4 & WebM files
 */

export function extractGoogleDriveId(url) {
  if (!url || typeof url !== 'string') return null;
  const fileMatch = url.match(/drive\.google\.com\/file\/d\/([A-Za-z0-9_-]+)/);
  if (fileMatch && fileMatch[1]) return fileMatch[1];

  const ucMatch = url.match(/drive\.google\.com\/uc\?[^#]*\bid=([A-Za-z0-9_-]+)/);
  if (ucMatch && ucMatch[1]) return ucMatch[1];

  return null;
}

export function parseVideoSource(url) {
  if (!url || typeof url !== 'string') {
    return { type: 'native', src: '' };
  }

  const trimmed = url.trim();

  // YouTube standard, short, embed, or shorts URL
  const ytMatch = trimmed.match(
    /(?:youtube\.com\/(?:watch\?v=|embed\/|shorts\/)|youtu\.be\/)([A-Za-z0-9_-]{6,})/
  );
  if (ytMatch && ytMatch[1]) {
    return {
      type: 'embed',
      provider: 'youtube',
      src: `https://www.youtube.com/embed/${ytMatch[1]}?autoplay=1&mute=1&rel=0&modestbranding=1&playsinline=1`,
    };
  }

  // Vimeo URL
  const vimeoMatch = trimmed.match(/vimeo\.com\/(?:video\/)?(\d+)/);
  if (vimeoMatch && vimeoMatch[1]) {
    return {
      type: 'embed',
      provider: 'vimeo',
      src: `https://player.vimeo.com/video/${vimeoMatch[1]}?autoplay=1&muted=1&title=0&byline=0&portrait=0`,
    };
  }

  // Google Drive URL
  const driveId = extractGoogleDriveId(trimmed);
  if (driveId) {
    // Direct download stream (`uc?export=download`) plays natively in <video> with preview fallback
    if (trimmed.includes('/uc?')) {
      return {
        type: 'native',
        provider: 'gdrive-direct',
        src: trimmed,
        fallbackEmbedSrc: `https://drive.google.com/file/d/${driveId}/preview`,
      };
    }

    // Google Drive /preview iframe embed
    return {
      type: 'embed',
      provider: 'gdrive',
      src: `https://drive.google.com/file/d/${driveId}/preview`,
    };
  }

  return {
    type: 'native',
    provider: 'direct',
    src: trimmed,
  };
}
