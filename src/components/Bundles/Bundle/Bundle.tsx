import type { BundleItem } from "../../../types";
import { CurrencyCode, formatMoney } from "../../../utils/currency";

interface BundleProps {
    bundle: BundleItem;
    currency?: CurrencyCode;
}

function formatExpiryDate(expiry?: string | Date | null): string | null {
    if (!expiry) return null;
    const date = expiry instanceof Date ? expiry : new Date(expiry);
    if (Number.isNaN(date.getTime())) return null;

    return new Intl.DateTimeFormat("en-US", {
        year: "numeric",
        month: "short",
        day: "numeric",
    }).format(date);
}

export function Bundle({ bundle, currency = "EUR" }: BundleProps) {
    const expiryLabel = formatExpiryDate(bundle.expiry);
    const totalGames =
        bundle.counts?.games ??
        bundle.tiers?.reduce(
            (acc, tier) => acc + (tier.games?.length ?? 0),
            0
        ) ??
        0;

    return (
        <article className="flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-4 shadow-2xs transition-colors hover:border-indigo-200">
            <div>
                <div className="flex items-start justify-between gap-3">
                    <h4 className="text-sm font-bold text-slate-900 leading-snug">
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
                            {totalGames} {totalGames === 1 ? "game" : "games"}
                        </span>
                    )}
                    {expiryLabel && <span>Expires: {expiryLabel}</span>}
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
                                    Tier {tierIdx + 1}:{" "}
                                    {formatMoney(tier.price.amount, tierCurrency)}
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
                        View bundle ↗
                    </a>
                </div>
            )}
        </article>
    );
}