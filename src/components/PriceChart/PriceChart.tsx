import { useMemo, useState } from "react";
import { BarList, Bold, Card, Text, Title } from "@tremor/react";
import type { CurrentData, DealItem, PriceGameEntry } from "../../types";
import { CurrencyCode, formatMoney } from "../../utils/currency";
import { extractDealExtraInfo } from "../../utils/dealExtras";

interface Props {
    currentData: CurrentData;
    currency?: CurrencyCode;
}

type SortMode = "price" | "discount";

function formatShortExpiry(expiry?: string | Date | null): string | null {
    if (!expiry) return null;
    const date = expiry instanceof Date ? expiry : new Date(expiry);
    if (Number.isNaN(date.getTime())) return null;

    return new Intl.DateTimeFormat("en-US", {
        month: "short",
        day: "numeric",
    }).format(date);
}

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

export function PriceChart({ currentData, currency = "EUR" }: Props) {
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

    const topDeal = filteredAndSortedDeals[0];
    const remainingDeals = filteredAndSortedDeals.slice(1);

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

    const getDealMeta = (deal: DealItem) => {
        const priceAmount = deal.price.amount;
        const drm = deal.drm?.map((d) => d.name).filter(Boolean).join(", ");
        const platforms = deal.platforms?.map((p) => p.name).filter(Boolean).join(", ");
        const extra = extractDealExtraInfo(deal);
        const voucherTag = extra.voucherCode ? `Code: ${extra.voucherCode}` : null;
        const restrictionTag =
            extra.restrictions.length > 0 ? extra.restrictions[0] : null;
        const cutTag = deal.cut && deal.cut > 0 ? `-${deal.cut}%` : null;
        const expiry = formatShortExpiry(deal.expiry);
        const expiryTag = expiry ? `Ends ${expiry}` : null;

        const hasHistoryLow = typeof deal.historyLow?.amount === "number";
        const lowTag = hasHistoryLow
            ? `Low: ${formatMoney(deal.historyLow!.amount, effectiveCurrency)}`
            : null;

        const isLowestInView =
            lowestPriceInList !== null && priceAmount === lowestPriceInList;
        const matchesOrBeatsLow =
            hasHistoryLow && priceAmount <= deal.historyLow!.amount;

        const baseDetails = [
            isLowestInView ? "Best" : null,
            drm,
            platforms,
            voucherTag,
            restrictionTag,
            expiryTag,
            lowTag,
        ].filter(Boolean);

        const mainLabel =
            baseDetails.length > 0
                ? `${deal.shop.name} · ${baseDetails.join(" · ")}`
                : deal.shop.name;

        return {
            mainLabel,
            cutTag,
            matchesOrBeatsLow,
        };
    };

    const topMeta = topDeal ? getDealMeta(topDeal) : null;
    const topBarWidthPercent = topDeal
        ? Math.max(28, Math.min(100, (topDeal.price.amount / maxPriceInList) * 100))
        : 100;

    const restRows = remainingDeals.map((deal) => {
        const meta = getDealMeta(deal);
        const badges = [
            meta.cutTag,
            meta.matchesOrBeatsLow ? "At/Below Low" : null,
        ].filter(Boolean);

        const fullLabel =
            badges.length > 0 ? `${meta.mainLabel} · ${badges.join(" · ")}` : meta.mainLabel;

        return {
            name: fullLabel,
            value: deal.price.amount,
            href: deal.url,
            target: "_blank",
        };
    });

    const countText = hasActiveFilters
        ? `Showing ${filteredAndSortedDeals.length} of ${baseValidDeals.length} stores`
        : `${filteredAndSortedDeals.length} stores`;

    return (
        <>
            <Title className="text-5xl font-bold mt-20 title mb-9">PRICES</Title>
            <Card className="p-6 rounded-xl shadow-sm">
                <div className="flex flex-wrap items-center justify-between gap-4 mb-5">
                    <div>
                        <h3 className="text-tremor-title text-tremor-content-strong dark:text-dark-tremor-content-strong font-bold">
                            Data of all stores
                        </h3>
                        <Text className="text-xs mt-1">
                            Click any store row to open the offer in a new tab
                        </Text>
                    </div>

                    <div className="flex flex-wrap items-center gap-3 bg-slate-50 border border-slate-200 rounded-lg px-3.5 py-2 shadow-2xs">
                        <div className="flex items-center gap-2">
                            <label
                                htmlFor="platform-filter"
                                className="text-xs font-semibold uppercase tracking-wide text-slate-700"
                            >
                                Platform
                            </label>
                            <select
                                id="platform-filter"
                                value={activePlatform}
                                onChange={(e) => setSelectedPlatform(e.target.value)}
                                className="border border-slate-300 rounded-md px-2.5 py-1.5 text-sm font-medium bg-white text-slate-900 shadow-2xs cursor-pointer focus:outline-none focus:ring-2 focus:ring-indigo-500"
                            >
                                <option value="ALL">All platforms</option>
                                {availablePlatforms.map((platform) => (
                                    <option key={platform} value={platform}>
                                        {platform}
                                    </option>
                                ))}
                            </select>
                        </div>

                        <div className="flex items-center gap-2">
                            <label
                                htmlFor="drm-filter"
                                className="text-xs font-semibold uppercase tracking-wide text-slate-700"
                            >
                                DRM
                            </label>
                            <select
                                id="drm-filter"
                                value={activeDrm}
                                onChange={(e) => setSelectedDrm(e.target.value)}
                                className="border border-slate-300 rounded-md px-2.5 py-1.5 text-sm font-medium bg-white text-slate-900 shadow-2xs cursor-pointer focus:outline-none focus:ring-2 focus:ring-indigo-500"
                            >
                                <option value="ALL">All DRM</option>
                                {availableDrms.map((drmName) => (
                                    <option key={drmName} value={drmName}>
                                        {drmName}
                                    </option>
                                ))}
                            </select>
                        </div>

                        {hasActiveFilters && (
                            <button
                                type="button"
                                onClick={handleResetFilters}
                                className="text-xs font-semibold px-2.5 py-1.5 rounded-md border border-slate-300 bg-white text-slate-700 hover:bg-slate-100 cursor-pointer transition-colors"
                            >
                                Reset
                            </button>
                        )}

                        <span className="text-xs font-semibold px-2.5 py-1 rounded-md bg-indigo-50 text-indigo-700">
                            {countText}
                        </span>
                    </div>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-3 pb-2 border-b">
                    <Text>
                        <Bold>Shop, DRM & Details</Bold>
                    </Text>

                    <div className="flex items-center gap-3">
                        <div className="flex items-center gap-1.5">
                            <label
                                htmlFor="sort-select"
                                className="text-xs font-medium text-slate-600"
                            >
                                Sort:
                            </label>
                            <select
                                id="sort-select"
                                value={sortBy}
                                onChange={(e) => setSortBy(e.target.value as SortMode)}
                                className="border border-slate-200 rounded-md px-2 py-1 text-xs font-medium bg-white text-slate-800 cursor-pointer focus:outline-none focus:ring-2 focus:ring-indigo-500"
                            >
                                <option value="price">Lowest price</option>
                                <option value="discount">Biggest discount</option>
                            </select>
                        </div>
                        <Text>
                            <Bold>Prices</Bold>
                        </Text>
                    </div>
                </div>

                {filteredAndSortedDeals.length > 0 && topDeal && topMeta ? (
                    <div className="mt-4 space-y-2">
                        <div className="group relative flex items-center justify-between pr-20">
                            <a
                                href={topDeal.url}
                                target="_blank"
                                rel="noopener noreferrer"
                                style={{ width: `${topBarWidthPercent}%` }}
                                className="min-w-fit max-w-full flex items-center justify-between gap-3 rounded-md bg-amber-200/80 hover:bg-amber-200 px-3 py-2 text-sm text-amber-950 transition-colors"
                            >
                                <span className="whitespace-nowrap font-medium">
                                    {topMeta.mainLabel}
                                </span>
                                <span className="flex items-center gap-1.5 shrink-0">
                                    {topMeta.cutTag && (
                                        <span className="rounded bg-amber-300/90 px-1.5 py-0.5 text-[11px] font-semibold text-amber-950">
                                            {topMeta.cutTag}
                                        </span>
                                    )}
                                    {topMeta.matchesOrBeatsLow && (
                                        <span className="rounded bg-emerald-100 px-1.5 py-0.5 text-[11px] font-semibold text-emerald-800">
                                            Low
                                        </span>
                                    )}
                                    <span
                                        aria-hidden="true"
                                        className="text-xs opacity-0 group-hover:opacity-100 transition-opacity"
                                    >
                                        ↗
                                    </span>
                                    <FlatCrownIcon />
                                </span>
                            </a>
                            <span className="absolute right-0 text-sm font-medium text-slate-800 tabular-nums">
                                {formatMoney(topDeal.price.amount, effectiveCurrency)}
                            </span>
                        </div>

                        {restRows.length > 0 && (
                            <BarList
                                data={restRows}
                                valueFormatter={(value) => formatMoney(value, effectiveCurrency)}
                                color="indigo"
                            />
                        )}
                    </div>
                ) : (
                    <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
                        <Text>No store prices match the selected filters.</Text>
                        {hasActiveFilters && (
                            <button
                                type="button"
                                onClick={handleResetFilters}
                                className="text-xs font-semibold px-3 py-1.5 rounded-md bg-indigo-50 text-indigo-700 hover:bg-indigo-100 cursor-pointer transition-colors"
                            >
                                Reset filters
                            </button>
                        )}
                    </div>
                )}
            </Card>
        </>
    );
}