const STORAGE_KEY = 'gala_2027_wish_wall_v1';
const MAX_SAVED_WISHES = 10;

export const STARTER_WISHES = [
  {
    id: 'starter-maya',
    author: 'Maya',
    text: 'May 2027 bring calm mornings, brave leaps, and laughter that echoes all year long.',
    isStarter: true,
    createdAt: '2026-12-26T10:00:00Z',
  },
  {
    id: 'starter-rohan',
    author: 'Rohan',
    text: 'Here is to new friendships, good health, and chasing the dreams we kept postponing.',
    isStarter: true,
    createdAt: '2026-12-26T11:15:00Z',
  },
  {
    id: 'starter-elena',
    author: 'Elena',
    text: 'Wishing everyone peace of mind, warm homes, and unforgettable golden evenings in 2027.',
    isStarter: true,
    createdAt: '2026-12-26T12:30:00Z',
  },
  {
    id: 'starter-liam',
    author: 'Liam',
    text: 'More adventures, less hurry, and joy in every small milestone ahead.',
    isStarter: true,
    createdAt: '2026-12-26T13:45:00Z',
  },
  {
    id: 'starter-aisha',
    author: 'Aisha',
    text: 'Sending light and gratitude to family and friends near and far. Happy 2027!',
    isStarter: true,
    createdAt: '2026-12-26T14:20:00Z',
  },
  {
    id: 'starter-noah',
    author: 'Noah',
    text: 'Cheers to bold ideas, kind hearts, and a brighter chapter starting right now.',
    isStarter: true,
    createdAt: '2026-12-26T15:05:00Z',
  },
];

function clean(str, max) {
  if (typeof str !== 'string') return '';
  return str.replace(/\s+/g, ' ').trim().slice(0, max);
}

export function loadSavedWishes() {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed
      .filter((w) => w && typeof w.text === 'string' && w.text.trim())
      .map((w, idx) => ({
        id: typeof w.id === 'string' ? w.id : `saved-${idx}`,
        author: clean(w.author, 28) || 'Guest',
        text: clean(w.text, 180),
        isUserWish: true,
        createdAt: typeof w.createdAt === 'string' ? w.createdAt : new Date().toISOString(),
      }))
      .slice(0, MAX_SAVED_WISHES);
  } catch {
    return [];
  }
}

export function saveUserWish({ author, text }) {
  const wish = {
    id: `wish-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    author: clean(author, 28) || 'Guest',
    text: clean(text, 180),
    isUserWish: true,
    createdAt: new Date().toISOString(),
  };

  if (!wish.text) return null;

  const existing = loadSavedWishes();
  const next = [wish, ...existing].slice(0, MAX_SAVED_WISHES);
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  } catch {
    // Storage quota or privacy mode; wish still appears for the current session
  }
  return wish;
}

export function buildWishWallItems(greeting) {
  const featured = {
    id: 'featured-greeting',
    author: clean(greeting?.from, 36) || 'Someone Special',
    to: clean(greeting?.to, 36) || 'Dear Friend',
    text: clean(greeting?.msg, 220),
    isFeatured: true,
    createdAt: new Date().toISOString(),
  };

  const saved = loadSavedWishes();
  // Keep up to 11 wishes on the pavilion ring so spacing stays generous & readable
  return [featured, ...saved, ...STARTER_WISHES].slice(0, 12);
}
