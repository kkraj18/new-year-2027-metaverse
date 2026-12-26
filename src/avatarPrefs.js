const STORAGE_KEY = 'gala_2027_avatar_v1';

export const AVATAR_STYLES = [
  { id: 'classic', label: 'Classic' },
  { id: 'female', label: 'Female' },
  { id: 'male', label: 'Male' },
];

export const OUTFIT_COLORS = [
  { id: 'ivory', label: 'Ivory Gold', hex: '#fff1cc', emissive: '#593b12', accent: '#f0c766' },
  { id: 'obsidian', label: 'Obsidian', hex: '#1e1c2b', emissive: '#100c1e', accent: '#f5ce73' },
  { id: 'gold', label: 'Champagne', hex: '#dfae4f', emissive: '#4d3006', accent: '#fff0b8' },
  { id: 'ruby', label: 'Royal Ruby', hex: '#8b1e34', emissive: '#380914', accent: '#f5c969' },
  { id: 'emerald', label: 'Emerald', hex: '#145443', emissive: '#06261d', accent: '#f0c766' },
  { id: 'sapphire', label: 'Sapphire', hex: '#1c3770', emissive: '#091638', accent: '#f5d480' },
];

export const SKIN_TONES = [
  { id: 'porcelain', label: 'Fair', hex: '#f6dfcb' },
  { id: 'warm', label: 'Light Warm', hex: '#e8c29e' },
  { id: 'honey', label: 'Medium', hex: '#c99368' },
  { id: 'bronze', label: 'Bronze', hex: '#9c6842' },
  { id: 'espresso', label: 'Deep', hex: '#633d28' },
];

export const ACCESSORIES = [
  { id: 'halo', label: 'Golden Halo' },
  { id: 'crown', label: 'Gala Crown' },
  { id: 'none', label: 'None' },
];

export const DEFAULT_AVATAR_PREFS = {
  style: 'classic',
  outfit: 'ivory',
  skin: 'warm',
  accessory: 'halo',
  photoDataUrl: '',
};

export function getOutfitOption(id) {
  return OUTFIT_COLORS.find((o) => o.id === id) || OUTFIT_COLORS[0];
}

export function getSkinOption(id) {
  return SKIN_TONES.find((s) => s.id === id) || SKIN_TONES[1];
}

export function loadAvatarPrefs() {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return { ...DEFAULT_AVATAR_PREFS };
    const parsed = JSON.parse(raw);
    return {
      style: AVATAR_STYLES.some((s) => s.id === parsed.style) ? parsed.style : DEFAULT_AVATAR_PREFS.style,
      outfit: OUTFIT_COLORS.some((o) => o.id === parsed.outfit) ? parsed.outfit : DEFAULT_AVATAR_PREFS.outfit,
      skin: SKIN_TONES.some((s) => s.id === parsed.skin) ? parsed.skin : DEFAULT_AVATAR_PREFS.skin,
      accessory: ACCESSORIES.some((a) => a.id === parsed.accessory) ? parsed.accessory : DEFAULT_AVATAR_PREFS.accessory,
      photoDataUrl:
        typeof parsed.photoDataUrl === 'string' && parsed.photoDataUrl.startsWith('data:image/')
          ? parsed.photoDataUrl
          : '',
    };
  } catch {
    return { ...DEFAULT_AVATAR_PREFS };
  }
}

export function saveAvatarPrefs(prefs) {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(prefs));
  } catch {
    // Private browsing or quota limit; still apply live for current session
  }
}

/**
 * Center-crops any uploaded image into a compact 256×256 JPEG data URL
 * so it stays sharp on the 3D avatar medallion and lightweight in localStorage.
 */
export function processAvatarPhotoFile(file) {
  return new Promise((resolve, reject) => {
    if (!file || !file.type.startsWith('image/')) {
      reject(new Error('Please choose a valid image file (JPG, PNG, or WebP).'));
      return;
    }

    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Could not read the selected photo.'));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error('Could not decode the selected image.'));
      img.onload = () => {
        const size = 256;
        const canvas = document.createElement('canvas');
        canvas.width = size;
        canvas.height = size;
        const ctx = canvas.getContext('2d');

        // Center-crop square keeping upper-center framing bias for portraits
        const minSide = Math.min(img.width, img.height);
        const sx = (img.width - minSide) * 0.5;
        const sy = Math.max(0, (img.height - minSide) * 0.25);

        ctx.fillStyle = '#14111d';
        ctx.fillRect(0, 0, size, size);
        ctx.drawImage(img, sx, sy, minSide, minSide, 0, 0, size, size);

        resolve(canvas.toDataURL('image/jpeg', 0.84));
      };
      img.src = reader.result;
    };
    reader.readAsDataURL(file);
  });
}
