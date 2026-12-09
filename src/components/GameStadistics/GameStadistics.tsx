import { Card, Metric, Text, ProgressBar, Grid, Col, Title } from "@tremor/react";
import { MainImage } from "../MainImage/MainImage";
import { CurrentData, LowestData, GameInfo } from "../../types";
import { CurrencyCode, formatMoney } from "../../utils/currency";

interface Props {
    currentData: CurrentData;
    lowestData: LowestData | undefined;
    gameInfoData: GameInfo;
    currency?: CurrencyCode;
}

function formatExpiryDate(expiry?: string | null): string | null {
    if (!expiry) return null;
    const date = new Date(expiry);
    if (Number.isNaN(date.getTime())) return null;

    return new Intl.DateTimeFormat("en-US", {
        month: "short",
        day: "numeric",
        year: "numeric",
    }).format(date);
}

function normalizeNames(value: unknown): string[] {
    if (!Array.isArray(value)) return [];
    return value
        .map((item) => {
            if (typeof item === "string") return item.trim();
            if (item && typeof item === "object" && "name" in item) {
                const name = (item as { name?: unknown }).name;
                return typeof name === "string" ? name.trim() : "";
            }
            return "";
        })
        .filter(Boolean);
}

function formatReleaseDate(value: unknown): string | null {
    if (!value) return null;
    if (typeof value === "number") return String(value);
    if (typeof value === "string") {
        const trimmed = value.trim();
        if (!trimmed) return null;
        if (/^\d{4}$/.test(trimmed)) return trimmed;
        const parsed = new Date(trimmed);
        if (!Number.isNaN(parsed.getTime())) {
            return new Intl.DateTimeFormat("en-US", {
                month: "short",
                day: "numeric",
                year: "numeric",
            }).format(parsed);
        }
        return trimmed;
    }
    return null;
}

export function GameStadistics({
    currentData,
    lowestData,
    gameInfoData,
    currency = "EUR",
}: Props) {
    const rawGames: any[] = Array.isArray(currentData?.game) ? currentData.game : [];
    const deals: any[] = [...(rawGames[0]?.deals ?? [])].sort(
        (a, b) => (a?.price?.amount ?? Infinity) - (b?.price?.amount ?? Infinity)
    );
    const bestDeal = deals[0];

    const effectiveCurrency = (bestDeal?.price?.currency as CurrencyCode) || currency;
    const currentShop = bestDeal?.shop?.name ?? "none";
    const currentPrice = formatMoney(bestDeal?.price?.amount, effectiveCurrency);
    const regularPrice = formatMoney(bestDeal?.regular?.amount, effectiveCurrency);
    const discountPercentage = bestDeal?.cut ?? 0;

    const drmText = bestDeal?.drm?.map((d: any) => d.name).filter(Boolean).join(", ");
    const platformsText = bestDeal?.platforms?.map((p: any) => p.name).filter(Boolean).join(", ");
    const dealMeta = [drmText, platformsText].filter(Boolean).join(" · ");
    const expiryLabel = formatExpiryDate(bestDeal?.expiry);

    const dealHistoryLow = bestDeal?.historyLow;
    const lowestAmount = lowestData?.priceNew ?? dealHistoryLow?.amount;
    const lowestShop = lowestData?.shop ?? currentShop;
    const lowestCut =
        lowestData?.cut ??
        (typeof lowestAmount === "number" &&
        typeof bestDeal?.regular?.amount === "number" &&
        bestDeal.regular.amount > 0
            ? Math.round(((bestDeal.regular.amount - lowestAmount) / bestDeal.regular.amount) * 100)
            : 0);
    const lowestDateLabel = formatExpiryDate(dealHistoryLow?.timestamp);

    const infoAny = gameInfoData as any;
    const imageUrl =
        infoAny?.assets?.banner600 ??
        infoAny?.assets?.boxart ??
        "/placeholder_img.webp";

    const developers = normalizeNames(infoAny?.developers);
    const publishers = normalizeNames(infoAny?.publishers);
    const releaseLabel = formatReleaseDate(infoAny?.releaseDate);
    const tags = normalizeNames(infoAny?.tags).slice(0, 4);

    const studioMeta = [
        developers.length > 0 ? `Dev: ${developers.join(", ")}` : null,
        publishers.length > 0 ? `Pub: ${publishers.join(", ")}` : null,
        releaseLabel ? `Released: ${releaseLabel}` : null,
    ]
        .filter(Boolean)
        .join(" · ");

    return (
        <>
            <Title className="text-5xl font-bold mt-5 mb-9 title">GAME STATISTICS</Title>
            <Grid numCols={1} numColsMd={2} className="gap-8 items-start">
                <Col className="flex flex-col gap-3">
                    <div className="rounded-xl overflow-hidden shadow-sm">
                        <MainImage imageUrl={imageUrl} />
                    </div>
                    <div className="pt-1">
                        <Text className="uppercase tracking-wide text-xs">Name</Text>
                        <Metric className="game-name mt-1 leading-tight">{gameInfoData.title}</Metric>
                        {studioMeta && (
                            <Text className="text-xs mt-1.5 text-slate-600">{studioMeta}</Text>
                        )}
                        {tags.length > 0 && (
                            <div className="flex flex-wrap gap-1.5 mt-2.5">
                                {tags.map((tag) => (
                                    <span
                                        key={tag}
                                        className="text-xs px-2 py-0.5 rounded-md bg-slate-100 text-slate-700"
                                    >
                                        {tag}
                                    </span>
                                ))}
                            </div>
                        )}
                    </div>
                </Col>

                <Col className="flex flex-col gap-6">
                    <Card className="w-full p-6 rounded-xl shadow-sm">
                        <div className="flex items-center justify-between gap-2 mb-1">
                            <Text className="font-medium">Current best price</Text>
                            <Text className="font-semibold">{currentShop}</Text>
                        </div>

                        {dealMeta && (
                            <Text className="text-xs mb-2">{dealMeta}</Text>
                        )}

                        <div className="flex items-baseline gap-3 my-1">
                            <Metric>{currentPrice}</Metric>
                            {discountPercentage > 0 && regularPrice !== "none" && (
                                <Text className="line-through text-sm">{regularPrice}</Text>
                            )}
                        </div>

                        <div className="flex items-center justify-between mt-3 mb-2 gap-2">
                            <Text className="text-xs">
                                {discountPercentage > 0 ? `${discountPercentage}% off` : "Regular price"}
                                {expiryLabel ? ` · Ends ${expiryLabel}` : ""}
                            </Text>
                            {bestDeal?.url && (
                                <a
                                    href={bestDeal.url}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="text-xs font-semibold hover:underline shrink-0"
                                >
                                    Go to store →
                                </a>
                            )}
                        </div>

                        <ProgressBar value={discountPercentage} color="slate" className="mt-2" />
                    </Card>

                    <Card className="w-full p-6 rounded-xl shadow-sm">
                        <div className="flex items-center justify-between gap-2 mb-2">
                            <Text className="font-medium">Lowest price</Text>
                            <Text className="font-semibold">{lowestShop}</Text>
                        </div>

                        <Metric className="my-1">{formatMoney(lowestAmount, effectiveCurrency)}</Metric>

                        <Text className="mt-3 mb-2 text-xs">
                            {lowestCut > 0
                                ? `${lowestCut}% historical discount`
                                : "No discount recorded"}
                            {lowestDateLabel ? ` · Recorded ${lowestDateLabel}` : ""}
                        </Text>

                        <ProgressBar value={lowestCut} color="slate" className="mt-2" />
                    </Card>
                </Col>
            </Grid>
        </>
    );
}