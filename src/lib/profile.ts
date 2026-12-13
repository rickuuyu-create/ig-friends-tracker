const reserved = new Set([
  'about', 'accounts', 'ads', 'api', 'challenge', 'developer', 'direct', 'directory',
  'emails', 'explore', 'graphql', 'legal', 'live', 'p', 'privacy', 'reel', 'reels',
  'share', 'stories', 'tags', 'tv', 'web', 'oauth', 'push', 's', 'ar', 'channel',
]);

export function validHandle(value: string) {
  return /^(?!\.)(?!.*\.\.)(?!.*\.$)[a-z0-9._]{1,30}$/i.test(value) && !reserved.has(value.toLowerCase());
}

// A profile URL identifies a handle, never a permanent ID or an image.
export function parseProfile(input: string): string | null {
  const text = input.trim();
  if (!text || text.length > 4096) return null;
  const handle = text.replace(/^@/, '');
  if (validHandle(handle) && !/^(?:(?:www|m)\.)?instagram\.com(?:\.|$)/i.test(handle)) return handle;
  const match = text.match(/(?:^|[\s(【<「：])((?:https?:\/\/)?(?:(?:www|m)\.)?instagram\.com\/[^\s<>」】)]+)/i);
  if (!match) return null;
  const path = match[1].split(/[?#]/)[0].replace(/^(?:https?:\/\/)?[^/]+\//i, '');
  const username = path.match(/^(?:_u\/)?([a-z0-9._]+)\/?$/i)?.[1];
  return username && validHandle(username) ? username : null;
}

export function sharedHandle(parts: string[]) {
  // Never mistake a human-readable title like "Instagram" for a username.
  for (const part of parts) {
    if (/instagram\.com\//i.test(part)) return parseProfile(part);
  }
  const mention = parts.find(part => part.trim().startsWith('@'));
  return mention ? parseProfile(mention) : null;
}

export type ImportDraft = { handle: string; auto: boolean };

export function consumeShare() {
  if (location.pathname !== '/share') return;
  let handle: string | null = null;
  let auto = false;
  try {
    const payload = sessionStorage.getItem('ig-share');
    sessionStorage.removeItem('ig-share');
    if (payload) {
      handle = sharedHandle(JSON.parse(payload));
      auto = true;
    } else {
      // External links cannot trigger a billable lookup.
      const query = new URLSearchParams(location.search);
      handle = sharedHandle([decodeURIComponent(location.hash.slice(1)), query.get('url') || '', query.get('text') || '', query.get('title') || '']);
    }
  } catch { /* Show the paste field for unavailable shares. */ }
  history.replaceState({ usr: { handle: handle || '', auto } }, '', '/add');
}

export function applyProfile<T extends { username: string; instagramUserId?: string; name: string; photoUrl: string }>(
  current: T, profile: { username: string; id: string; fullName: string; profilePicUrl: string },
): T {
  if (current.username.toLowerCase() !== profile.username.toLowerCase() ||
      (current.instagramUserId && current.instagramUserId !== profile.id)) return current;
  return { ...current, instagramUserId: profile.id, name: current.name || profile.fullName,
    photoUrl: current.photoUrl || profile.profilePicUrl };
}
