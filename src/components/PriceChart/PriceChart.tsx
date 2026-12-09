import { useMemo, useState } from "react";
import { BarList, Bold, Card, Text, Title } from "@tremor/react";
import { CurrentData } from "../../types";
import { CurrencyCode, formatMoney } from "../../utils/currency";

interface Props {
    currentData: CurrentData;
    currency?: CurrencyCode;
}

interface DealItem {
    shop?: { name?: string };
    price?: { amount?: number; currency?: string };
    regular?: { amount?: number };
    cut?: number;
    drm?: { name?: string }[];
    platforms?: { name?: string }[];
    expiry?: string | null;
    historyLow?: { amount?: number; currency?: string };
    url?: string;
}

interface PriceGameEntry {
    deals?: DealItem[];
}

type SortMode = "price" | "discount";

function formatShortExpiry(expiry?: string | null): string | null {
    if (!expiry) return null;
    const date = new Date(expiry);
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
            return a.price!.amount! - b.price!.amount!;
        });
    }, [baseValidDeals, activePlatform, activeDrm, sortBy]);

    const topDeal = filteredAndSortedDeals[0];
    const remainingDeals = filteredAndSortedDeals.slice(1);

    const lowestPriceInList = useMemo(() => {
        if (!filteredAndSortedDeals.length) return null;
        return Math.min(...filteredAndSortedDeals.map((d) => d.price!.amount!));
    }, [filteredAndSortedDeals]);

    const maxPriceInList = useMemo(() => {
        if (!filteredAndSortedDeals.length) return 1;
        return Math.max(...filteredAndSortedDeals.map((d) => d.price!.amount!)) || 1;
    }, [filteredAndSortedDeals]);

    const effectiveCurrency =
        (filteredAndSortedDeals[0]?.price?.currency as CurrencyCode) || currency;

    const buildBarItem = (deal: DealItem) => {
        const priceAmount = deal.price!.amount!;
        const drm = deal.drm?.map((d) => d.name).filter(Boolean).join(", ");
        const platforms = deal.platforms?.map((p) => p.name).filter(Boolean).join(", ");
        const cutTag = deal.cut && deal.cut > 0 ? `-${deal.cut}%` : null;
        const expiry = formatShortExpiry(deal.expiry);
        const expiryTag = expiry ? `Ends ${expiry}` : null;

        const hasHistoryLow = typeof deal.historyLow?.amount === "number";
        const lowTag = hasHistoryLow
            ? `Low: ${formatMoney(deal.historyLow!.amount!, effectiveCurrency)}`
            : null;

        const isLowestInView =
            lowestPriceInList !== null && priceAmount === lowestPriceInList;
        const matchesOrBeatsLow =
            hasHistoryLow && priceAmount <= deal.historyLow!.amount!;

        const badges = [
            isLowestInView ? "Best" : null,
            matchesOrBeatsLow ? "At/Below Low" : null,
        ].filter(Boolean);

        const details = [
            ...badges,
            drm,
            platforms,
            cutTag,
            expiryTag,
            lowTag,
        ].filter(Boolean);

        const label =
            details.length > 0
                ? `${deal.shop!.name!} · ${details.join(" · ")}`
                : deal.shop!.name!;

        return {
            name: label,
            value: priceAmount,
            href: deal.url,
            target: "_blank",
        };
    };

    const topRow = topDeal ? buildBarItem(topDeal) : null;
    const topBarWidthPercent = topDeal
        ? Math.max(8, Math.min(100, Math.round((topDeal.price!.amount! / maxPriceInList) * 100)))
        : 100;
    const restRows = remainingDeals.map(buildBarItem);

    return (
        <>
            <Title className="text-5xl font-bold mt-20 title mb-9">PRICES</Title>
            <Card className="p-6 rounded-xl shadow-sm">
                <div className="flex flex-wrap items-center justify-between gap-4 mb-5">
                    <div>
                        <h3 className="text-tremor-title text-tremor-content-strong dark:text-dark-tremor-content-strong font-bold">
                            Data of all stores
                        </h3>
                        <Text className="text-xs mt-1">Click any store row to open the offer</Text>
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
                                className="text-xs font-semibold px-2.5 py-1.5 rounded-md border border-slate-300 bg-white text-slate-700 hover:bg-slate-100 cursor-pointer"
                            >
                                Reset
                            </button>
                        )}

                        <span className="text-xs font-semibold px-2 py-0.5 rounded-md bg-indigo-50 text-indigo-700">
                            {filteredAndSortedDeals.length}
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

                {filteredAndSortedDeals.length > 0 && topRow ? (
                    <div className="mt-4 space-y-2">
                        <div className="flex items-center justify-between">
                            <div className="flex-1 min-w-0 mr-4">
                                <a
                                    href={topRow.href}
                                    target={topRow.target}
                                    rel="noopener noreferrer"
                                    style={{ width: `${topBarWidthPercent}%` }}
                                    className="flex items-center justify-between gap-3 rounded-md bg-amber-200/80 hover:bg-amber-200 px-3 py-2 text-sm text-amber-950 transition-colors min-w-fit max-w-full"
                                >
                                    <span className="truncate">{topRow.name}</span>
                                    <FlatCrownIcon />
                                </a>
                            </div>
                            <span className="text-sm text-slate-700 tabular-nums shrink-0">
                                {formatMoney(topRow.value, effectiveCurrency)}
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
                                className="text-xs font-semibold px-3 py-1.5 rounded-md bg-indigo-50 text-indigo-700 hover:bg-indigo-100 cursor-pointer"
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