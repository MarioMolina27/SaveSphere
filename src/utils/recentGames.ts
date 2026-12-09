export interface RecentGameItem {
	id: string;
	title: string;
	imageUrl?: string;
}

const RECENT_GAMES_KEY = "itad_recent_games_v1";
const MAX_RECENT_GAMES = 5;

export function getRecentGames(): RecentGameItem[] {
	try {
		const raw = localStorage.getItem(RECENT_GAMES_KEY);
		if (!raw) return [];
		const parsed = JSON.parse(raw);
		if (!Array.isArray(parsed)) return [];
		return parsed.filter(
			(item): item is RecentGameItem =>
				Boolean(item) && typeof item.id === "string" && typeof item.title === "string"
		);
	} catch {
		return [];
	}
}

export function saveRecentGame(game: RecentGameItem): RecentGameItem[] {
	const current = getRecentGames().filter((item) => item.id !== game.id);
	const updated = [
		{
			id: game.id,
			title: game.title.trim(),
			imageUrl: game.imageUrl,
		},
		...current,
	].slice(0, MAX_RECENT_GAMES);

	try {
		localStorage.setItem(RECENT_GAMES_KEY, JSON.stringify(updated));
	} catch {
		// Ignorar errores de cuota o modo privado en localStorage
	}

	return updated;
}