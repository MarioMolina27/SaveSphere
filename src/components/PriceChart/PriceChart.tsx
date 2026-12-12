import { useMemo, useState } from "react";
import { Card, Text, Title } from "@tremor/react";
import type { CurrentData, DealItem, PriceGameEntry } from "../../types";
import type { CurrencyCode } from "../../utils/currency";
import { extractDealExtraInfo } from "../../utils/dealExtras";
import { useI18n } from "../../i18n/I18nProvider";
import { stagger } from "../../utils/motion";

interface Props {
    currentData: CurrentData;
    currency?: CurrencyCode;
}

type SortMode = "price" | "discount";

function FlatCrownIcon() {
    return (
        <svg
            viewBox="0 0 24 24"
            fill="currentColor"
            className="w-4 h-4 text-amber-600 shrink-0"
            aria-hidden="true"
        >
            <path d="M3 18h18v2H3v-2zm0-11 5.2 4.5L12 5l3.8 6.5L21 7l-1.5 9h-15L3 7z" />
        </svg>
    );
}

interface DealRowProps {
    href?: string;
    shopName: string;
    details: string[];
    cutTag: string | null;
    lowBadge: string | null;
    showBestBadge: string | null;
    highlight?: boolean;
    barPercent: number;
    priceLabel: string;
    /** Posición en la lista (para escalonar la animación de entrada) */
    index: number;
}

/**
 * Fila de una tienda. La barra es solo un fondo proporcional al precio;
 * el texto fluye por encima y hace salto de línea, así nunca se corta ni
 * se solapa con el precio (ni en móvil ni en escritorio).
 */
function DealRow({
    href,
    shopName,
    details,
    cutTag,
    lowBadge,
    showBestBadge,
    highlight = false,
    barPercent,
    priceLabel,
    index,
}: DealRowProps) {
    const bgClass = highlight
        ? "bg-amber-100/80 hover:bg-amber-100"
        : "bg-slate-50 hover:bg-indigo-50/70";
    const barClass = highlight ? "bg-amber-400" : "bg-indigo-300";
    const textClass = highlight ? "text-amber-950" : "text-slate-900";
    const detailClass = highlight ? "text-amber-900/80" : "text-slate-600";

    const content = (
        <>
            <span className="relative flex items-start justify-between gap-3 px-3 pt-2.5 pb-3.5">
                <span className="min-w-0 flex-1">
                    <span className="flex flex-wrap items-center gap-x-1.5 gap-y-1">
                        <span
                            className={`text-sm font-semibold break-words ${textClass}`}
                        >
                            {shopName}
                        </span>
                        {highlight && <FlatCrownIcon />}
                        {showBestBadge && (
                            <span className="rounded bg-amber-300/90 px-1.5 py-0.5 text-[11px] font-semibold text-amber-950">
                                {showBestBadge}
                            </span>
                        )}
                        {cutTag && (
                            <span className="rounded bg-white/70 px-1.5 py-0.5 text-[11px] font-semibold text-slate-800">
                                {cutTag}
                            </span>
                        )}
                        {lowBadge && (
                            <span className="rounded bg-emerald-100 px-1.5 py-0.5 text-[11px] font-semibold text-emerald-800">
                                {lowBadge}
                            </span>
                        )}
                    </span>
                    {details.length > 0 && (
                        <span
                            className={`mt-0.5 block text-xs leading-snug break-words ${detailClass}`}
                        >
                            {details.join(" · ")}
                        </span>
                    )}
                </span>
                <span
                    className={`shrink-0 text-sm font-semibold tabular-nums ${textClass}`}
                >
                    {priceLabel}
                </span>
            </span>
            {/* Barra fina proporcional al precio (no tapa el texto) */}
            <span
                aria-hidden="true"
                className={`absolute bottom-0 left-0 h-1 origin-left animate-grow-x rounded-r-full ${barClass}`}
                style={{
                    width: `${barPercent}%`,
                    animationDelay: `${Math.min(index, 14) * 30 + 200}ms`,
                }}
            />
        </>
    );

    const rowClass = `group relative block animate-fade-up overflow-hidden rounded-md transition-colors ${bgClass}`;
    const rowStyle = stagger(index, 30, 14);

    return href ? (
        <a
            href={href}
            target="_blank"
            rel="noopener noreferrer"
            style={rowStyle}
            className={`${rowClass} focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500`}
        >
            {content}
        </a>
    ) : (
        <div className={rowClass} style={rowStyle}>
            {content}
        </div>
    );
}

export function PriceChart({ currentData, currency = "EUR" }: Props) {
    const { t, formatMoney, formatDate } = useI18n();
    const [selectedPlatform, setSelectedPlatform] = useState<string>("ALL");
    const [selectedDrm, setSelectedDrm] = useState<string>("ALL");
    const [sortBy, setSortBy] = useState<SortMode>("price");

    const rawGames: PriceGameEntry[] = Array.isArray(currentData?.game)
        ? currentData.game
        : [];

    const firstGameDeals = rawGames[0]?.deals ?? [];

    const baseValidDeals = useMemo(() => {
        return firstGameDeals.filter(
            (deal) => deal?.shop?.name && typeof deal?.price?.amount === "number"
        );
    }, [firstGameDeals]);

    const availablePlatforms = useMemo(() => {
        const set = new Set<string>();
        for (const deal of baseValidDeals) {
            for (const platform of deal.platforms ?? []) {
                if (platform?.name) {
                    set.add(platform.name);
                }
            }
        }
        return Array.from(set).sort((a, b) => a.localeCompare(b));
    }, [baseValidDeals]);

    const availableDrms = useMemo(() => {
        const set = new Set<string>();
        for (const deal of baseValidDeals) {
            for (const item of deal.drm ?? []) {
                if (item?.name) {
                    set.add(item.name);
                }
            }
        }
        return Array.from(set).sort((a, b) => a.localeCompare(b));
    }, [baseValidDeals]);

    const activePlatform =
        selectedPlatform !== "ALL" && !availablePlatforms.includes(selectedPlatform)
            ? "ALL"
            : selectedPlatform;

    const activeDrm =
        selectedDrm !== "ALL" && !availableDrms.includes(selectedDrm)
            ? "ALL"
            : selectedDrm;

    const hasActiveFilters = activePlatform !== "ALL" || activeDrm !== "ALL";

    const handleResetFilters = () => {
        setSelectedPlatform("ALL");
        setSelectedDrm("ALL");
    };

    const filteredAndSortedDeals = useMemo(() => {
        const filtered = baseValidDeals.filter((deal) => {
            const matchesPlatform =
                activePlatform === "ALL" ||
                (deal.platforms ?? []).some((p) => p?.name === activePlatform);

            const matchesDrm =
                activeDrm === "ALL" ||
                (deal.drm ?? []).some((d) => d?.name === activeDrm);

            return matchesPlatform && matchesDrm;
        });

        return [...filtered].sort((a, b) => {
            if (sortBy === "discount") {
                const cutDiff = (b.cut ?? 0) - (a.cut ?? 0);
                if (cutDiff !== 0) return cutDiff;
            }
            return a.price.amount - b.price.amount;
        });
    }, [baseValidDeals, activePlatform, activeDrm, sortBy]);

    const lowestPriceInList = useMemo(() => {
        if (!filteredAndSortedDeals.length) return null;
        return Math.min(...filteredAndSortedDeals.map((d) => d.price.amount));
    }, [filteredAndSortedDeals]);

    const maxPriceInList = useMemo(() => {
        if (!filteredAndSortedDeals.length) return 1;
        return Math.max(...filteredAndSortedDeals.map((d) => d.price.amount)) || 1;
    }, [filteredAndSortedDeals]);

    const effectiveCurrency =
        (filteredAndSortedDeals[0]?.price?.currency as CurrencyCode) || currency;

    const buildRow = (deal: DealItem, index: number) => {
        const priceAmount = deal.price.amount;
        const drm = deal.drm?.map((d) => d.name).filter(Boolean).join(", ");
        const platforms = deal.platforms?.map((p) => p.name).filter(Boolean).join(", ");
        const extra = extractDealExtraInfo(deal);

        const expiry = formatDate(deal.expiry, { month: "short", day: "numeric" });
        const hasHistoryLow = typeof deal.historyLow?.amount === "number";

        const isLowestInView =
            lowestPriceInList !== null && priceAmount === lowestPriceInList;
        const matchesOrBeatsLow =
            hasHistoryLow && priceAmount <= deal.historyLow!.amount;

        const details = [
            drm,
            platforms,
            extra.voucherCode ? t("prices.code", { value: extra.voucherCode }) : null,
            extra.restrictions.length > 0 ? extra.restrictions[0] : null,
            expiry ? t("prices.ends", { date: expiry }) : null,
            hasHistoryLow
                ? t("prices.low", {
                      value: formatMoney(deal.historyLow!.amount, effectiveCurrency),
                  })
                : null,
        ].filter((item): item is string => Boolean(item));

        const isTop = index === 0;

        return (
            <DealRow
                key={`${deal.shop.name}-${deal.url ?? index}-${index}`}
                href={deal.url}
                shopName={deal.shop.name}
                details={details}
                cutTag={deal.cut && deal.cut > 0 ? `-${deal.cut}%` : null}
                lowBadge={
                    matchesOrBeatsLow
                        ? isTop
                            ? t("prices.lowBadge")
                            : t("prices.atBelowLow")
                        : null
                }
                showBestBadge={isLowestInView ? t("prices.best") : null}
                highlight={isTop}
                barPercent={Math.max(
                    4,
                    Math.min(100, (priceAmount / maxPriceInList) * 100)
                )}
                priceLabel={formatMoney(priceAmount, effectiveCurrency)}
                index={index}
            />
        );
    };

    const countText = hasActiveFilters
        ? t("prices.showing", {
              shown: filteredAndSortedDeals.length,
              total: baseValidDeals.length,
          })
        : t("prices.stores", { count: filteredAndSortedDeals.length });

    const selectClass =
        "w-full sm:w-auto border border-slate-300 rounded-md px-2.5 py-1.5 text-sm font-medium bg-white text-slate-900 shadow-2xs cursor-pointer focus:outline-none focus:ring-2 focus:ring-indigo-500";

    return (
        <>
            <Title className="text-3xl sm:text-4xl lg:text-5xl font-bold mt-12 sm:mt-20 title mb-5 sm:mb-9">
                {t("prices.title")}
            </Title>
            <Card className="p-4 sm:p-6 rounded-xl shadow-sm">
                <div className="flex flex-col gap-4 lg:flex-row lg:flex-wrap lg:items-center lg:justify-between mb-5">
                    <div>
                        <h3 className="text-tremor-title text-tremor-content-strong dark:text-dark-tremor-content-strong font-bold">
                            {t("prices.subtitle")}
                        </h3>
                        <Text className="text-xs mt-1">{t("prices.hint")}</Text>
                    </div>

                    <div className="grid grid-cols-2 sm:flex sm:flex-wrap sm:items-center gap-3 bg-slate-50 border border-slate-200 rounded-lg px-3.5 py-3 sm:py-2 shadow-2xs">
                        <div className="flex flex-col items-start gap-1 sm:flex-row sm:items-center sm:gap-2 min-w-0">
                            <label
                                htmlFor="platform-filter"
                                className="text-xs font-semibold uppercase tracking-wide text-slate-700"
                            >
                                {t("prices.platform")}
                            </label>
                            <select
                                id="platform-filter"
                                value={activePlatform}
                                onChange={(e) => setSelectedPlatform(e.target.value)}
                                className={selectClass}
                            >
                                <option value="ALL">{t("prices.allPlatforms")}</option>
                                {availablePlatforms.map((platform) => (
                                    <option key={platform} value={platform}>
                                        {platform}
                                    </option>
                                ))}
                            </select>
                        </div>

                        <div className="flex flex-col items-start gap-1 sm:flex-row sm:items-center sm:gap-2 min-w-0">
                            <label
                                htmlFor="drm-filter"
                                className="text-xs font-semibold uppercase tracking-wide text-slate-700"
                            >
                                {t("prices.drm")}
                            </label>
                            <select
                                id="drm-filter"
                                value={activeDrm}
                                onChange={(e) => setSelectedDrm(e.target.value)}
                                className={selectClass}
                            >
                                <option value="ALL">{t("prices.allDrm")}</option>
                                {availableDrms.map((drmName) => (
                                    <option key={drmName} value={drmName}>
                                        {drmName}
                                    </option>
                                ))}
                            </select>
                        </div>

                        <div className="col-span-2 flex flex-wrap items-center gap-2 sm:contents">
                            {hasActiveFilters && (
                                <button
                                    type="button"
                                    onClick={handleResetFilters}
                                    className="text-xs font-semibold px-2.5 py-1.5 rounded-md border border-slate-300 bg-white text-slate-700 hover:bg-slate-100 cursor-pointer transition-colors"
                                >
                                    {t("prices.reset")}
                                </button>
                            )}

                            <span className="text-xs font-semibold px-2.5 py-1 rounded-md bg-indigo-50 text-indigo-700">
                                {countText}
                            </span>
                        </div>
                    </div>
                </div>

                <div className="flex items-center justify-between gap-3 pb-2 border-b">
                    <div className="hidden sm:block">
                        <Text className="font-bold">{t("prices.colShop")}</Text>
                    </div>

                    <div className="flex w-full sm:w-auto items-center justify-between sm:justify-end gap-3">
                        <div className="flex items-center gap-1.5">
                            <label
                                htmlFor="sort-select"
                                className="text-xs font-medium text-slate-600"
                            >
                                {t("prices.sort")}
                            </label>
                            <select
                                id="sort-select"
                                value={sortBy}
                                onChange={(e) => setSortBy(e.target.value as SortMode)}
                                className="border border-slate-200 rounded-md px-2 py-1 text-xs font-medium bg-white text-slate-800 cursor-pointer focus:outline-none focus:ring-2 focus:ring-indigo-500"
                            >
                                <option value="price">{t("prices.sortPrice")}</option>
                                <option value="discount">{t("prices.sortDiscount")}</option>
                            </select>
                        </div>
                        <Text className="font-bold">{t("prices.colPrices")}</Text>
                    </div>
                </div>

                {filteredAndSortedDeals.length > 0 ? (
                    <div className="mt-3 space-y-1.5 sm:space-y-2">
                        {filteredAndSortedDeals.map((deal, index) => buildRow(deal, index))}
                    </div>
                ) : (
                    <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
                        <Text>{t("prices.noMatch")}</Text>
                        {hasActiveFilters && (
                            <button
                                type="button"
                                onClick={handleResetFilters}
                                className="text-xs font-semibold px-3 py-1.5 rounded-md bg-indigo-50 text-indigo-700 hover:bg-indigo-100 cursor-pointer transition-colors"
                            >
                                {t("prices.resetFilters")}
                            </button>
                        )}
                    </div>
                )}
            </Card>
        </>
    );
}
