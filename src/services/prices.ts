import {
	CurrencyCode,
	getCountryForCurrency,
	getSavedCurrency,
} from "../utils/currency";

const apiKey = import.meta.env.VITE_ITAD_API_KEY;
const ITAD_BASE_URL = "/api/itad";

interface RawBundleItem {
	title?: string;
	page?: {
		name?: string;
	};
	expiry?: string;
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