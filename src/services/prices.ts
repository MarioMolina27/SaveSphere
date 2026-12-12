import {
	CurrencyCode,
	getCountryForCurrency,
	getSavedCurrency,
} from "../utils/currency";
import type { PriceHistoryData, PriceHistoryPoint } from "../types";

const apiKey = import.meta.env.VITE_ITAD_API_KEY;
const ITAD_BASE_URL = "/api/itad";

interface RawBundleItem {
	title?: string;
	page?: {
		name?: string;
	};
	expiry?: string;
}

interface RawHistoryEntry {
	timestamp?: string | number;
	date?: string;
	shop?: {
		id?: number | string;
		name?: string;
	} | string;
	deal?: {
		price?: {
			amount?: number;
			currency?: string;
		};
		regular?: {
			amount?: number;
			currency?: string;
		};
		cut?: number;
	};
}

function normalizeHistoryEntries(rawList: RawHistoryEntry[]): PriceHistoryPoint[] {
	const parsed: PriceHistoryPoint[] = [];

	for (const item of rawList) {
		const rawPrice =
			typeof item?.deal?.price?.amount === "number"
				? item.deal.price.amount
				: null;

		if (typeof rawPrice !== "number" || Number.isNaN(rawPrice)) continue;

		const rawTime = item?.timestamp ?? item?.date;
		const dateObj =
			typeof rawTime === "number"
				? new Date(rawTime < 1e12 ? rawTime * 1000 : rawTime)
				: rawTime
				? new Date(rawTime)
				: null;

		if (!dateObj || Number.isNaN(dateObj.getTime())) continue;

		const shopName =
			typeof item?.shop === "string"
				? item.shop
				: typeof item?.shop?.name === "string"
				? item.shop.name
				: undefined;

		parsed.push({
			timestamp: dateObj.getTime(),
			date: new Intl.DateTimeFormat("en-US", {
				month: "short",
				day: "numeric",
				year: "2-digit",
			}).format(dateObj),
			price: rawPrice,
			cut: typeof item?.deal?.cut === "number" ? item.deal.cut : undefined,
			shop: shopName,
		});
	}

	parsed.sort((a, b) => a.timestamp - b.timestamp);
	return parsed;
}

export const fetchPrices = async (
	gameIds: string[],
	currency: CurrencyCode = getSavedCurrency()
) => {
	if (!gameIds.length) return [];

	const country = getCountryForCurrency(currency);
	const url = `${ITAD_BASE_URL}/games/prices/v2?key=${apiKey}&country=${country}&nondeals=true`;

	try {
		const response = await fetch(url, {
			method: "POST",
			headers: {
				"Content-Type": "application/json",
				Accept: "application/json",
			},
			body: JSON.stringify(gameIds),
		});

		if (!response.ok) throw new Error("Error en la petición");

		return await response.json();
	} catch (error) {
		console.error("Error al realizar la petición de precios:", error);
		throw error;
	}
};

export const fetchLowPrice = async (
	gameName: string,
	currency: CurrencyCode = getSavedCurrency()
) => {
	const country = getCountryForCurrency(currency);
	const url = `${ITAD_BASE_URL}/games/historylow/v1?key=${apiKey}&country=${country}`;

	try {
		const response = await fetch(url, {
			method: "POST",
			headers: {
				"Content-Type": "application/json",
				Accept: "application/json",
			},
			body: JSON.stringify([gameName]),
		});

		if (!response.ok) throw new Error("Error en la petición");

		const data = await response.json();
		const firstGame = data?.[0]?.low;

		if (firstGame) {
			const { price, cut, shop } = firstGame;

			return {
				priceNew: price?.amount,
				cut,
				shop: shop?.name,
			};
		}

		return null;
	} catch (error) {
		console.error("Error al realizar la petición de mínimo histórico:", error);
		throw error;
	}
};

export const fetchBundles = async (gameName: string) => {
	const url = `${ITAD_BASE_URL}/games/bundles/v2?key=${apiKey}&id=${gameName}`;

	try {
		const response = await fetch(url);

		if (!response.ok) throw new Error("Error en la petición");

		const data = await response.json();

		if (Array.isArray(data?.list) && data.list.length > 0) {
			return (data.list as RawBundleItem[]).map((bundle) => ({
				title: bundle.title,
				bundle: bundle.page?.name,
				expiry: bundle.expiry,
			}));
		}

		return [];
	} catch (error) {
		console.error("Error al realizar la petición de bundles:", error);
		throw error;
	}
};

export const fetchGameInfo = async (gameName: string) => {
	const url = `${ITAD_BASE_URL}/games/info/v2?key=${apiKey}&id=${gameName}`;

	try {
		const response = await fetch(url);

		if (!response.ok) throw new Error("Error en la petición");

		return await response.json();
	} catch (error) {
		console.error("Error al realizar la petición de información del juego:", error);
		throw error;
	}
};

export const fetchPriceHistory = async (
	gameId: string,
	currency: CurrencyCode = getSavedCurrency()
): Promise<PriceHistoryData> => {
	const trimmedId = gameId.trim();
	if (!trimmedId) {
		return { points: [] };
	}

	const country = getCountryForCurrency(currency);
	const params = new URLSearchParams({
		key: apiKey ?? "",
		id: trimmedId,
		country,
	});

	const url = `${ITAD_BASE_URL}/games/history/v2?${params.toString()}`;

	try {
		const response = await fetch(url, {
			headers: { Accept: "application/json" },
		});

		if (!response.ok) {
			return { points: [] };
		}

		const payload: unknown = await response.json();

		const entries: RawHistoryEntry[] = Array.isArray(payload)
			? (payload as RawHistoryEntry[])
			: payload && typeof payload === "object"
			? Array.isArray((payload as Record<string, unknown>).history)
				? ((payload as Record<string, unknown>).history as RawHistoryEntry[])
				: Array.isArray((payload as Record<string, unknown>).data)
				? ((payload as Record<string, unknown>).data as RawHistoryEntry[])
				: []
			: [];

		const points = normalizeHistoryEntries(entries);
		if (points.length === 0) {
			return { points: [] };
		}

		const prices = points.map((p) => p.price);
		return {
			points,
			lowestPrice: Math.min(...prices),
			highestPrice: Math.max(...prices),
		};
	} catch (error) {
		console.error("Error al realizar la petición de historial de precios:", error);
		return { points: [] };
	}
};

export interface WishlistPriceInfo {
	/** Mejor precio actual entre todas las tiendas */
	amount?: number;
	shop?: string;
	url?: string;
	/** Mínimo histórico */
	lowAmount?: number;
}

/**
 * Consulta en 2 peticiones (precios actuales + mínimos históricos) todos los
 * juegos de la wishlist a la vez. Devuelve un mapa id -> info.
 */
export const fetchWishlistPrices = async (
	ids: string[],
	currency: CurrencyCode = getSavedCurrency()
): Promise<Record<string, WishlistPriceInfo>> => {
	if (!ids.length) return {};

	const country = getCountryForCurrency(currency);
	const options = {
		method: "POST",
		headers: {
			"Content-Type": "application/json",
			Accept: "application/json",
		},
		body: JSON.stringify(ids),
	};

	const pricesUrl = `${ITAD_BASE_URL}/games/prices/v2?key=${apiKey}&country=${country}&nondeals=true`;
	const lowUrl = `${ITAD_BASE_URL}/games/historylow/v1?key=${apiKey}&country=${country}`;

	const [pricesResponse, lowResponse] = await Promise.all([
		fetch(pricesUrl, options),
		fetch(lowUrl, options).catch(() => null),
	]);

	if (!pricesResponse.ok) throw new Error("Error en la petición de precios");

	const pricesPayload: unknown = await pricesResponse.json();
	let lowPayload: unknown = [];
	if (lowResponse && lowResponse.ok) {
		try {
			lowPayload = await lowResponse.json();
		} catch {
			lowPayload = [];
		}
	}

	const result: Record<string, WishlistPriceInfo> = {};
	for (const id of ids) result[id] = {};

	if (Array.isArray(pricesPayload)) {
		pricesPayload.forEach((entry, index) => {
			const game = entry as {
				id?: string;
				deals?: Array<{
					price?: { amount?: number };
					shop?: { name?: string };
					url?: string;
				}>;
			};
			const id = game?.id ?? ids[index];
			if (!id || !result[id]) return;

			let best: (typeof game.deals extends Array<infer D> | undefined ? D : never) | undefined;
			for (const deal of game.deals ?? []) {
				if (typeof deal?.price?.amount !== "number") continue;
				if (!best || deal.price.amount < (best.price?.amount ?? Infinity)) {
					best = deal;
				}
			}
			if (best) {
				result[id].amount = best.price?.amount;
				result[id].shop = best.shop?.name;
				result[id].url = best.url;
			}
		});
	}

	if (Array.isArray(lowPayload)) {
		lowPayload.forEach((entry, index) => {
			const row = entry as { id?: string; low?: { price?: { amount?: number } } };
			const id = row?.id ?? ids[index];
			const amount = row?.low?.price?.amount;
			if (id && result[id] && typeof amount === "number") {
				result[id].lowAmount = amount;
			}
		});
	}

	return result;
};
