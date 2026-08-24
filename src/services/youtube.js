export function extractVideoId(input) {
  if (!input || typeof input !== 'string') return null;
  const trimmed = input.trim();
  if (!trimmed) return null;

  // Direct 11-character video ID
  if (/^[a-zA-Z0-9_-]{11}$/.test(trimmed)) {
    return trimmed;
  }

  // Matches youtube.com/watch?v=, youtu.be/, youtube.com/shorts/, youtube.com/embed/
  const regExp = /(?:youtube\.com\/(?:[^\/]+\/.+\/|(?:v|e(?:mbed)?|shorts)\/|.*[?&]v=)|youtu\.be\/)([a-zA-Z0-9_-]{11})/i;
  const match = trimmed.match(regExp);

  return (match && match[1]) ? match[1] : null;
}

export function getFallbackThumbnailUrl(videoId) {
  return `https://img.youtube.com/vi/${videoId}/hqdefault.jpg`;
}

export async function fetchVideoMetadata(urlInput) {
  const videoId = extractVideoId(urlInput);
  if (!videoId) {
    throw new Error('Invalid YouTube URL. Please enter a valid YouTube video or shorts link.');
  }

  const canonicalUrl = `https://www.youtube.com/watch?v=${videoId}`;
  const fallbackThumb = getFallbackThumbnailUrl(videoId);

  // 1. Primary: YouTube oEmbed API
  try {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 4000);

    const oembedUrl = `https://www.youtube.com/oembed?url=${encodeURIComponent(canonicalUrl)}&format=json`;
    const response = await fetch(oembedUrl, { signal: controller.signal });
    clearTimeout(timeoutId);

    if (response.ok) {
      const data = await response.json();
      if (data.title) {
        return {
          videoId,
          title: data.title,
          thumbnailUrl: data.thumbnail_url || fallbackThumb,
          url: canonicalUrl,
        };
      }
    }
  } catch (_) {
    // Proceed to CORS proxy fallback
  }

  // 2. Secondary: noembed API (CORS friendly for web applications)
  try {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 4000);

    const noembedUrl = `https://noembed.com/embed?url=${encodeURIComponent(canonicalUrl)}`;
    const response = await fetch(noembedUrl, { signal: controller.signal });
    clearTimeout(timeoutId);

    if (response.ok) {
      const data = await response.json();
      if (data.title) {
        return {
          videoId,
          title: data.title,
          thumbnailUrl: data.thumbnail_url || fallbackThumb,
          url: canonicalUrl,
        };
      }
    }
  } catch (_) {
    // Fallback
  }

  // 3. Robust Fallback
  return {
    videoId,
    title: `YouTube Video (${videoId})`,
    thumbnailUrl: fallbackThumb,
    url: canonicalUrl,
  };
}
