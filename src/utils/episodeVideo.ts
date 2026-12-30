export function getEpisodeVideo(value: string | undefined) {
  if (!value) return undefined;

  let url: URL;
  try {
    url = new URL(value);
  } catch {
    return undefined;
  }
  if (url.protocol !== 'https:' || url.username || url.password || url.port) {
    return undefined;
  }

  const host = url.hostname.replace(/^www\./, '');
  if (host === 'youtube.com' || host === 'youtu.be') {
    const id = host === 'youtu.be'
      ? url.pathname.slice(1)
      : url.pathname === '/watch' ? url.searchParams.get('v') : null;
    if (id && /^[\w-]{11}$/.test(id)) {
      return {
        watchUrl: 'https://www.youtube.com/watch?v=' + id,
        embedUrl: 'https://www.youtube.com/embed/' + id,
        platform: 'YouTube',
      };
    }
  }

  if ([
    'vkvideo.ru',
    'vk.com',
    'vk.ru',
  ].includes(host)) {
    const match = url.pathname.match(/^\/video(-?\d+)_(\d+)\/?$/);
    const ownerId = match?.[1] ?? url.searchParams.get('oid');
    const videoId = match?.[2] ?? url.searchParams.get('id');
    if ((match || url.pathname === '/video_ext.php') &&
      ownerId && /^-?\d+$/.test(ownerId) && videoId && /^\d+$/.test(videoId)) {
      const embedParams = new URLSearchParams({ oid: ownerId, id: videoId });
      const hash = url.searchParams.get('hash');
      if (hash && /^[\da-f]+$/i.test(hash)) embedParams.set('hash', hash);
      return {
        watchUrl: 'https://vkvideo.ru/video' + ownerId + '_' + videoId,
        embedUrl: (match ? 'https://vkvideo.ru' : url.origin) + '/video_ext.php?' + embedParams.toString(),
        platform: 'VK Видео',
      };
    }
  }
}
