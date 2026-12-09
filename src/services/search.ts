import type { GameSearchItem } from "../types";

const apiKey = import.meta.env.VITE_ITAD_API_KEY;
const ITAD_BASE_URL = "/api/itad";

export const fetchGameSearch = async (gameName: string): Promise<GameSearchItem[]> => {
	const trimmed = gameName.trim();
	if (!trimmed) return [];

	const url = `${ITAD_BASE_URL}/games/search/v1?key=${apiKey}&title=${encodeURIComponent(
		trimmed
	)}`;

	const response = await fetch(url);
	if (!response.ok) {
		throw new Error(`Error en la petición (${response.status})`);
	}

	const data = (await response.json()) as GameSearchItem[] | undefined;
	return Array.isArray(data) ? data : [];
};