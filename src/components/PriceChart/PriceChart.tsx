import { useMemo, useState } from "react";
import { BarList, Bold, Card, Flex, Text, Title } from "@tremor/react";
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

function formatShortExpiry(expiry?: string | null): string | null {
    if (!expiry) return null;
    const date = new Date(expiry);
    if (Number.isNaN(date.getTime())) return null;

    return new Intl.DateTimeFormat("en-US", {
        month: "short",
        day: "numeric",
    }).format(date);
}

export function PriceChart({ currentData, currency = "EUR" }: Props) {
    const [selectedPlatform, setSelectedPlatform] = useState<string>("ALL");

    const rawGames: PriceGameEntry[] = Array.isArray(currentData?.game)
        ? currentData.game
        : [];

    const firstGameDeals = rawGames[0]?.deals ?? [];

    const availablePlatforms = useMemo(() => {
        const set = new Set<string>();
        for (const deal of firstGameDeals) {
            if (!deal?.shop?.name || typeof deal?.price?.amount !== "number") continue;
            for (const platform of deal.platforms ?? []) {
                if (platform?.name) {
                    set.add(platform.name);
                }
            }
        }
        return Array.from(set).sort((a, b) => a.localeCompare(b));
    }, [firstGameDeals]);

    const activePlatform =
        selectedPlatform !== "ALL" && !availablePlatforms.includes(selectedPlatform)
            ? "ALL"
            : selectedPlatform;

    const validDeals = useMemo(() => {
        return firstGameDeals
            .filter((deal) => deal?.shop?.name && typeof deal?.price?.amount === "number")
            .filter((deal) => {
                if (activePlatform === "ALL") return true;
                return (deal.platforms ?? []).some((p) => p?.name === activePlatform);
            })
            .sort((a, b) => a.price!.amount! - b.price!.amount!);
    }, [firstGameDeals, activePlatform]);

    const effectiveCurrency =
        (validDeals[0]?.price?.currency as CurrencyCode) || currency;

    const gameData = validDeals.map((deal) => {
        const drm = deal.drm?.map((d) => d.name).filter(Boolean).join(", ");
        const platforms = deal.platforms?.map((p) => p.name).filter(Boolean).join(", ");
        const cutTag = deal.cut && deal.cut > 0 ? `-${deal.cut}%` : null;
        const expiry = formatShortExpiry(deal.expiry);
        const expiryTag = expiry ? `Ends ${expiry}` : null;
        const lowTag =
            typeof deal.historyLow?.amount === "number"
                ? `Low: ${formatMoney(deal.historyLow.amount, effectiveCurrency)}`
                : null;

        const details = [drm, platforms, cutTag, expiryTag, lowTag].filter(Boolean);
        const label =
            details.length > 0
                ? `${deal.shop!.name!} · ${details.join(" · ")}`
                : deal.shop!.name!;

        return {
            name: label,
            value: deal.price!.amount!,
            href: deal.url,
            target: "_blank",
        };
    });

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

                    <div className="flex items-center gap-3 bg-slate-50 border border-slate-200 rounded-lg px-3.5 py-2 shadow-2xs">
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
                            className="border border-slate-300 rounded-md px-3 py-1.5 text-sm font-medium bg-white text-slate-900 shadow-2xs cursor-pointer focus:outline-none focus:ring-2 focus:ring-indigo-500"
                        >
                            <option value="ALL">All platforms</option>
                            {availablePlatforms.map((platform) => (
                                <option key={platform} value={platform}>
                                    {platform}
                                </option>
                            ))}
                        </select>
                        <span className="text-xs font-semibold px-2 py-0.5 rounded-md bg-indigo-50 text-indigo-700">
                            {gameData.length}
                        </span>
                    </div>
                </div>

                <Flex className="pb-2 border-b">
                    <Text>
                        <Bold>Shop, DRM & Details</Bold>
                    </Text>
                    <Text>
                        <Bold>Prices</Bold>
                    </Text>
                </Flex>

                {gameData.length > 0 ? (
                    <BarList
                        data={gameData}
                        valueFormatter={(value) => formatMoney(value, effectiveCurrency)}
                        className="mt-4"
                        color="indigo"
                    />
                ) : (
                    <Text className="mt-4">
                        {activePlatform === "ALL"
                            ? "No store prices available."
                            : `No offers available for ${activePlatform}.`}
                    </Text>
                )}
            </Card>
        </>
    );
}