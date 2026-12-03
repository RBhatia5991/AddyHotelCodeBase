import axios from 'axios';

const API_BASE = 'http://localhost:5002/api';
const CACHE_KEY = 'site_media_settings_cache';

export const SITE_MEDIA_DEFAULTS = {
    heroBgImage: '/images/guest_house/img_8480.jpg',
    siteWatermarkImage: '/images/temple_bg_clean.jpg',
    loginBgImage: '/images/temple_bg_clean.jpg',
    highlight1Image: '/images/guest_house/img_8528.jpg',
    highlight2Image: '/images/guest_house/img_8480.jpg',
    highlight3Image: '/images/guest_house/img_8522.jpg',
    roomCover_ac: '/images/guest_house/img_8528.jpg',
    'roomCover_non-ac': '/images/guest_house/img_8512.jpg',
    roomCover_hall: '/images/guest_house/img_8497.jpg',
    locationCover_7: '/images/guest_house/img_8480.jpg',
    locationCover_2: '/images/guest_house/img_8525.jpg',
    locationCover_3: '/images/guest_house/img_8512.jpg'
} as const;

export const isBlockedPortrait = (url?: string): boolean => {
    if (!url) return false;
    return url.includes('img_8486') || url.includes('img_8487');
};

export const readCachedSettings = (): Record<string, string> => {
    try {
        const raw = localStorage.getItem(CACHE_KEY);
        return raw ? JSON.parse(raw) : {};
    } catch {
        return {};
    }
};

export const writeCachedSettings = (data: Record<string, string>) => {
    try {
        localStorage.setItem(CACHE_KEY, JSON.stringify(data));
    } catch {
        // Ignore storage quota issues
    }
};

export const siteMediaApi = {
    async getSettings(): Promise<Record<string, string>> {
        try {
            const res = await axios.get<Record<string, string>>(`${API_BASE}/settings`);
            const data = res.data && typeof res.data === 'object' ? res.data : {};
            writeCachedSettings(data);
            return data;
        } catch {
            return readCachedSettings();
        }
    },

    async saveSettings(patch: Record<string, string>): Promise<void> {
        await axios.post(`${API_BASE}/settings`, patch);
        const merged = { ...readCachedSettings(), ...patch };
        writeCachedSettings(merged);
        window.dispatchEvent(new CustomEvent('site-media-updated', { detail: merged }));
    },

    async uploadImageFile(file: File): Promise<string> {
        const dataUrl = await new Promise<string>((resolve, reject) => {
            const reader = new FileReader();
            reader.onload = () => resolve(String(reader.result || ''));
            reader.onerror = () => reject(new Error('Could not read selected file'));
            reader.readAsDataURL(file);
        });

        const res = await axios.post<{ url: string }>(`${API_BASE}/settings/upload`, {
            dataUrl,
            filename: file.name
        });
        return res.data.url;
    }
};

export function resolveRoomImages(
    settings: Record<string, string>,
    propertyDbId: number,
    categoryId: 'ac' | 'non-ac' | 'hall',
    defaultImages: string[]
): string[] {
    const perPropertyKey = `roomCover_${propertyDbId}_${categoryId}`;
    const globalKey = `roomCover_${categoryId}`;
    const override = (settings[perPropertyKey] || settings[globalKey] || '').trim();

    if (!override || isBlockedPortrait(override)) {
        return defaultImages;
    }
    const rest = defaultImages.filter(img => img !== override);
    return [override, ...rest];
}

export function resolveLocationCover(
    settings: Record<string, string>,
    propertyDbId: number,
    propertyCoverUrl: string | undefined,
    fallback: string
): string {
    const settingCover = (settings[`locationCover_${propertyDbId}`] || '').trim();
    if (settingCover && !isBlockedPortrait(settingCover)) {
        return settingCover;
    }
    if (propertyCoverUrl && !isBlockedPortrait(propertyCoverUrl) && !propertyCoverUrl.includes('img_8490')) {
        return propertyCoverUrl;
    }
    return fallback;
}
