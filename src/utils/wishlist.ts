import type { CurrencyCode } from "./currency";

export interface WishlistItem {
	id: string;
	title: string;
	imageUrl?: string;
	addedAt: number;
	/** Precio objetivo; null/undefined = sin objetivo */
	targetPrice?: number | null;
	/** Moneda en la que se fijó el objetivo */
	targetCurrency?: CurrencyCode;
}

export const WISHLIST_KEY = "savesphere_wishlist_v1";

export function loadWishlist(): WishlistItem[] {
	try {
		const raw = localStorage.getItem(WISHLIST_KEY);
		if (!raw) return [];
		const parsed: unknown = JSON.parse(raw);
		if (!Array.isArray(parsed)) return [];

		return parsed
			.filter(
				(item): item is WishlistItem =>
					Boolean(item) &&
					typeof item.id === "string" &&
					typeof item.title === "string"
			)
			.map((item) => ({
				id: item.id,
				title: item.title,
				imageUrl: typeof item.imageUrl === "string" ? item.imageUrl : undefined,
				addedAt: typeof item.addedAt === "number" ? item.addedAt : Date.now(),
				targetPrice:
					typeof item.targetPrice === "number" && item.targetPrice > 0
						? item.targetPrice
						: null,
				targetCurrency:
					item.targetCurrency === "EUR" || item.targetCurrency === "USD"
						? item.targetCurrency
						: undefined,
			}));
	} catch {
		return [];
	}
}

export function saveWishlist(items: WishlistItem[]): void {
	try {
		localStorage.setItem(WISHLIST_KEY, JSON.stringify(items));
	} catch {
		// Ignorar errores de cuota o modo privado
	}
}

export type TargetStatus =
	| "reached" // precio actual <= objetivo
	| "above" // precio actual > objetivo
	| "none" // sin objetivo
	| "other-currency" // objetivo fijado en otra moneda
	| "unknown"; // no hay precio actual

export interface TargetEvaluation {
	status: TargetStatus;
	/** Cuánto por encima del objetivo está el precio (solo si status === "above") */
	diff?: number;
}

export function evaluateTarget(
	item: Pick<WishlistItem, "targetPrice" | "targetCurrency"> | undefined,
	bestAmount: number | undefined,
	currency: CurrencyCode
): TargetEvaluation {
	if (!item || typeof item.targetPrice !== "number") return { status: "none" };
	if (item.targetCurrency && item.targetCurrency !== currency) {
		return { status: "other-currency" };
	}
	if (typeof bestAmount !== "number") return { status: "unknown" };
	if (bestAmount <= item.targetPrice + 1e-9) return { status: "reached" };
	return { status: "above", diff: bestAmount - item.targetPrice };
}

/** Convierte "9,99", "9.99" o "9,99 €" en 9.99. Devuelve null si no es válido. */
export function parsePriceInput(text: string): number | null {
	const cleaned = text.replace(/[^\d.,]/g, "").replace(",", ".");
	if (!cleaned) return null;
	const value = parseFloat(cleaned);
	if (!Number.isFinite(value) || value <= 0) return null;
	return Math.round(value * 100) / 100;
}
