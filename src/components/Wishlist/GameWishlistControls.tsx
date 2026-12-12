import { useState } from "react";
import { useI18n } from "../../i18n/I18nProvider";
import type { CurrencyCode } from "../../utils/currency";
import { evaluateTarget, WishlistItem } from "../../utils/wishlist";
import { StarIcon } from "./StarIcon";
import { TargetPriceInput } from "./TargetPriceInput";
import { TargetStatus } from "./TargetStatus";

interface Props {
	item: WishlistItem | undefined;
	currency: CurrencyCode;
	bestAmount?: number;
	onToggle: () => void;
	onTargetChange: (value: number | null) => void;
	/** Evita ids duplicados si el componente se renderiza dos veces */
	idPrefix?: string;
	className?: string;
}

/** Controles de la ficha de un juego: añadir a deseos + precio objetivo */
export function GameWishlistControls({
	item,
	currency,
	bestAmount,
	onToggle,
	onTargetChange,
	idPrefix = "target",
	className = "mt-4",
}: Props) {
	const { t } = useI18n();
	// Pequeño "pop" de la estrella solo cuando el usuario añade el juego
	const [pop, setPop] = useState(false);
	const inWishlist = Boolean(item);
	const evaluation = evaluateTarget(item, bestAmount, currency);

	return (
		<div
			className={`${className} rounded-2xl border p-4 sm:p-5 space-y-3 ${
				evaluation.status === "reached"
					? "border-emerald-300 bg-emerald-50/70"
					: "border-slate-200 bg-white/80"
			}`}
		>
			<button
				type="button"
				onClick={() => {
					if (!inWishlist) setPop(true);
					onToggle();
				}}
				aria-pressed={inWishlist}
				aria-label={inWishlist ? t("wishlist.remove") : t("wishlist.add")}
				title={inWishlist ? t("wishlist.remove") : t("wishlist.add")}
				className={`inline-flex items-center gap-2 rounded-lg border px-3.5 py-2 text-sm font-semibold transition active:scale-95 cursor-pointer ${
					inWishlist
						? "border-amber-300 bg-amber-50 text-amber-800 hover:bg-amber-100"
						: "border-slate-300 bg-white text-slate-800 hover:bg-slate-50"
				}`}
			>
				<span
					className={`inline-flex ${pop && inWishlist ? "animate-pop" : ""}`}
					onAnimationEnd={() => setPop(false)}
				>
					<StarIcon filled={inWishlist} className="h-4 w-4" />
				</span>
				{inWishlist ? t("wishlist.inList") : t("wishlist.add")}
			</button>

			{item && (
				<>
					<TargetPriceInput
						id={`${idPrefix}-${item.id}`}
						value={item.targetPrice}
						currency={currency}
						disabledValue={evaluation.status === "other-currency"}
						onChange={onTargetChange}
					/>
					<TargetStatus
						evaluation={evaluation}
						targetPrice={item.targetPrice}
						targetCurrency={item.targetCurrency}
						bestAmount={bestAmount}
						currency={currency}
						verbose
					/>
				</>
			)}
		</div>
	);
}
