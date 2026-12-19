export function getInstagramEmbedUrl(rawUrl) {
  if (!rawUrl || typeof rawUrl !== 'string') return '';
  const trimmed = rawUrl.trim();
  if (!trimmed) return '';

  // Match instagram.com/(optional-username/)(reel|reels|p|tv)/CODE
  const match = trimmed.match(
    /(?:https?:\/\/)?(?:www\.)?instagram\.com\/(?:[^/?#]+\/)?(reel|reels|p|tv)\/([A-Za-z0-9_-]+)/i
  );
  if (!match) return '';

  const type = match[1].toLowerCase() === 'reels' ? 'reel' : match[1].toLowerCase();
  const code = match[2];
  return `https://www.instagram.com/${type}/${code}/embed/`;
}

export function getInstagramHandle(profileUrl, fallback = '@britomotors.ms') {
  if (!profileUrl || typeof profileUrl !== 'string') return fallback;
  const match = profileUrl.trim().match(
    /(?:https?:\/\/)?(?:www\.)?instagram\.com\/([A-Za-z0-9._]+)/i
  );
  if (!match) return fallback;
  const segment = match[1].toLowerCase();
  if (['reel', 'reels', 'p', 'tv', 'stories', 'explore'].includes(segment)) {
    return fallback;
  }
  return `@${match[1]}`;
}

export function isDirectVideoUrl(url) {
  if (!url || typeof url !== 'string') return false;
  return /\.(mp4|webm|mov|m4v|ogg)(\?|#|$)/i.test(url.trim());
}

export function resolveClientMedia({ mediaType, avatarUrl, videoUrl, instagramUrl }) {
  const mode = (mediaType || '').toLowerCase();

  if (mode === 'instagram') {
    const embedUrl = getInstagramEmbedUrl(instagramUrl);
    if (embedUrl) return { type: 'instagram', src: embedUrl };
  }

  if (mode === 'video' && videoUrl?.trim()) {
    return { type: 'video', src: videoUrl.trim(), poster: avatarUrl || undefined };
  }

  if (mode === 'foto') {
    return { type: 'image', src: avatarUrl || '' };
  }

  // Fallback auto-detection when mediaType is not explicitly set
  if (instagramUrl?.trim()) {
    const embedUrl = getInstagramEmbedUrl(instagramUrl);
    if (embedUrl) return { type: 'instagram', src: embedUrl };
  }

  if (videoUrl?.trim() || isDirectVideoUrl(avatarUrl)) {
    const src = (videoUrl || avatarUrl || '').trim();
    return { type: 'video', src, poster: videoUrl ? (avatarUrl || undefined) : undefined };
  }

  return { type: 'image', src: avatarUrl || '' };
}
