import type { GameSearchResponse } from '../new_types';

const apiKey = import.meta.env.VITE_ITAD_API_KEY;
const ITAD_BASE_URL = '/api/itad';

export const fetchGameSearch = async (gameName: string) => {
    const trimmed = gameName.trim();
    if (!trimmed) return [];

    const url = `${ITAD_BASE_URL}/games/search/v1?key=${apiKey}&title=${encodeURIComponent(trimmed)}`;
    try {
        const response = await fetch(url);

        if (!response.ok) throw new Error('Error en la petición');

        const data = (await response.json()) as GameSearchResponse[] | undefined;
        return data ?? [];
    } catch (error) {
        throw error;
    }
};