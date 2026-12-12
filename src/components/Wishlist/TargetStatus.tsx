import { useI18n } from "../../i18n/I18nProvider";
import type { CurrencyCode } from "../../utils/currency";
import type { TargetEvaluation } from "../../utils/wishlist";

interface Props {
	evaluation: TargetEvaluation;
	targetPrice?: number | null;
	targetCurrency?: CurrencyCode;
	bestAmount?: number;
	currency: CurrencyCode;
	/** Mostrar la frase larga de "objetivo alcanzado" (ficha del juego) */
	verbose?: boolean;
}

export function TargetStatus({
	evaluation,
	targetPrice,
	targetCurrency,
	bestAmount,
	currency,
	verbose = false,
}: Props) {
	const { t, formatMoney } = useI18n();
	const targetLabel =
		typeof targetPrice === "number"
			? formatMoney(targetPrice, targetCurrency ?? currency)
			: "";

	switch (evaluation.status) {
		case "reached":
			return (
				<div className="min-w-0">
					<span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 px-2.5 py-1 text-xs font-bold text-emerald-800">
						<span aria-hidden="true">✓</span> {t("wishlist.targetReached")}
					</span>
					{verbose && (
						<p className="mt-1 text-xs text-emerald-800">
							{t("wishlist.targetReachedDetail", {
								price: formatMoney(bestAmount, currency),
								target: targetLabel,
							})}
						</p>
					)}
				</div>
			);
		case "above":
			return (
				<p className="text-xs text-slate-600">
					{t("wishlist.aboveTarget", {
						diff: formatMoney(evaluation.diff, currency),
						target: targetLabel,
					})}
				</p>
			);
		case "other-currency":
			return (
				<p className="text-xs text-amber-700">
					{t("wishlist.otherCurrency", {
						target: targetLabel,
						currency: targetCurrency ?? "",
					})}
				</p>
			);
		case "unknown":
			return <p className="text-xs text-slate-500">{t("wishlist.unavailable")}</p>;
		default:
			return <p className="text-xs text-slate-500">{t("wishlist.noTarget")}</p>;
	}
}
