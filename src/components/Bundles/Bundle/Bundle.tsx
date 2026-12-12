import type { BundleItem } from "../../../types";
import type { CurrencyCode } from "../../../utils/currency";
import { useI18n } from "../../../i18n/I18nProvider";
import { stagger } from "../../../utils/motion";

interface BundleProps {
    bundle: BundleItem;
    currency?: CurrencyCode;
    /** Posición en el listado (escalona la animación de entrada) */
    index?: number;
}

export function Bundle({ bundle, currency = "EUR", index = 0 }: BundleProps) {
    const { t, formatMoney, formatDate } = useI18n();
    const expiryLabel = formatDate(bundle.expiry);
    const totalGames =
        bundle.counts?.games ??
        bundle.tiers?.reduce(
            (acc, tier) => acc + (tier.games?.length ?? 0),
            0
        ) ??
        0;

    return (
        <article
            style={stagger(index)}
            className="flex animate-fade-up flex-col justify-between rounded-xl border border-slate-200 bg-white p-4 shadow-2xs transition hover:-translate-y-0.5 hover:border-indigo-200 hover:shadow-md"
        >
            <div>
                <div className="flex items-start justify-between gap-3">
                    <h4 className="min-w-0 text-sm font-bold text-slate-900 leading-snug break-words">
                        {bundle.title}
                    </h4>
                    {bundle.page?.name && (
                        <span className="shrink-0 rounded-md bg-indigo-50 px-2 py-0.5 text-xs font-semibold text-indigo-700">
                            {bundle.page.name}
                        </span>
                    )}
                </div>

                <div className="mt-2.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-slate-600">
                    {totalGames > 0 && (
                        <span>
                            {t(totalGames === 1 ? "bundle.gameOne" : "bundle.gameMany", {
                                count: totalGames,
                            })}
                        </span>
                    )}
                    {expiryLabel && <span>{t("bundle.expires", { date: expiryLabel })}</span>}
                </div>

                {bundle.tiers && bundle.tiers.length > 0 && (
                    <div className="mt-3 flex flex-wrap gap-1.5">
                        {bundle.tiers.map((tier, tierIdx) => {
                            const tierCurrency =
                                (tier.price?.currency as CurrencyCode) || currency;
                            return (
                                <span
                                    key={tierIdx}
                                    className="rounded-md border border-slate-200 bg-slate-50 px-2 py-0.5 text-xs font-medium text-slate-700 tabular-nums"
                                >
                                    {t("bundle.tier", {
                                        n: tierIdx + 1,
                                        price: formatMoney(tier.price.amount, tierCurrency),
                                    })}
                                </span>
                            );
                        })}
                    </div>
                )}
            </div>

            {bundle.url && (
                <div className="mt-4 pt-3 border-t border-slate-100 flex justify-end">
                    <a
                        href={bundle.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-xs font-semibold text-indigo-600 hover:text-indigo-800 transition-colors"
                    >
                        {t("bundle.view")}
                    </a>
                </div>
            )}
        </article>
    );
}