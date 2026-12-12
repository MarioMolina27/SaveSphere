import { useCallback, useEffect, useState } from "react";
import type { CurrencyCode } from "../utils/currency";
import {
	loadWishlist,
	saveWishlist,
	WISHLIST_KEY,
	WishlistItem,
} from "../utils/wishlist";

export function useWishlist() {
	const [items, setItems] = useState<WishlistItem[]>(() => loadWishlist());

	// Mantener sincronizadas varias pestañas abiertas
	useEffect(() => {
		const onStorage = (event: StorageEvent) => {
			if (event.key === WISHLIST_KEY) setItems(loadWishlist());
		};
		window.addEventListener("storage", onStorage);
		return () => window.removeEventListener("storage", onStorage);
	}, []);

	const update = useCallback((fn: (prev: WishlistItem[]) => WishlistItem[]) => {
		setItems((prev) => {
			const next = fn(prev);
			saveWishlist(next);
			return next;
		});
	}, []);

	const add = useCallback(
		(game: { id: string; title: string; imageUrl?: string }) => {
			update((prev) => {
				if (prev.some((item) => item.id === game.id)) return prev;
				return [
					{
						id: game.id,
						title: game.title,
						imageUrl: game.imageUrl,
						addedAt: Date.now(),
						targetPrice: null,
					},
					...prev,
				];
			});
		},
		[update]
	);

	const remove = useCallback(
		(id: string) => update((prev) => prev.filter((item) => item.id !== id)),
		[update]
	);

	const setTarget = useCallback(
		(id: string, price: number | null, currency: CurrencyCode) =>
			update((prev) =>
				prev.map((item) =>
					item.id === id
						? {
								...item,
								targetPrice: price,
								targetCurrency: price === null ? undefined : currency,
						  }
						: item
				)
			),
		[update]
	);

	const has = useCallback(
		(id: string) => items.some((item) => item.id === id),
		[items]
	);

	return { items, add, remove, setTarget, has };
}
