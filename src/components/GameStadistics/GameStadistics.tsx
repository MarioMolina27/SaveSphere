import type { ReactNode } from "react";
import { Card, Metric, Text, Grid, Col, Title } from "@tremor/react";
import { MainImage } from "../MainImage/MainImage";
import type {
    CurrentData,
    DealItem,
    GameInfoData,
    LowestData,
    PriceGameEntry,
} from "../../types";
import type { CurrencyCode } from "../../utils/currency";
import { useI18n } from "../../i18n/I18nProvider";
import { extractDealExtraInfo } from "../../utils/dealExtras";

interface Props {
    currentData: CurrentData;
    lowestData: LowestData | undefined;
    gameInfoData: GameInfoData;
    currency?: CurrencyCode;
    /** Contenido extra bajo las etiquetas (p. ej. controles de wishlist) */
    actions?: ReactNode;
}

function extractOptionalDate(value: unknown): string | Date | null {
    if (!value || typeof value !== "object") return null;
    const record = value as Record<string, unknown>;
    const candidate = record.timestamp ?? record.date ?? record.recordedAt;
    if (typeof candidate === "string" || candidate instanceof Date) {
        return candidate;
    }
    return null;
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

function formatReleaseDate(
    value: unknown,
    formatDate: (v: string | Date) => string | null
): string | null {
    if (!value) return null;
    if (typeof value === "number") return String(value);
    if (typeof value === "string") {
        const trimmed = value.trim();
        if (!trimmed) return null;
        if (/^\d{4}$/.test(trimmed)) return trimmed;
        return formatDate(trimmed) ?? trimmed;
    }
    return null;
}

function PercentageBar({ percentage }: { percentage: number }) {
    const safeWidth = Math.min(100, Math.max(0, Number.isFinite(percentage) ? percentage : 0));

    return (
        <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-slate-200">
            <div
                className="h-full origin-left animate-grow-x rounded-full bg-slate-700 transition-all duration-300"
                style={{ width: `${safeWidth}%`, animationDelay: "200ms" }}
            />
        </div>
    );
}

export function GameStadistics({
    currentData,
    lowestData,
    gameInfoData,
    currency = "EUR",
    actions,
}: Props) {
    const { t, formatMoney, formatDate } = useI18n();
    const rawGames: PriceGameEntry[] = Array.isArray(currentData?.game)
        ? currentData.game
        : [];

    const deals: DealItem[] = [...(rawGames[0]?.deals ?? [])].sort(
        (a, b) => (a?.price?.amount ?? Infinity) - (b?.price?.amount ?? Infinity)
    );
    const bestDeal = deals[0];

    const drmList = Array.from(
        new Set(
            (bestDeal?.drm ?? [])
                .map((d) => d?.name?.trim())
                .filter((name): name is string => Boolean(name))
        )
    );
    const drmLabel = drmList.length > 0 ? drmList.join(" · ") : null;

    const platformsList = Array.from(
        new Set(
            (bestDeal?.platforms ?? [])
                .map((p) => p?.name?.trim())
                .filter((name): name is string => Boolean(name))
        )
    );
    const platformsLabel = platformsList.length > 0 ? platformsList.join(", ") : null;

    const { voucherCode, voucherDiscountLabel, restrictions } =
        extractDealExtraInfo(bestDeal);

    const storeCount = deals.length;

    const effectiveCurrency =
        (bestDeal?.price?.currency as CurrencyCode) || currency;
    const currentAmount = bestDeal?.price?.amount;
    const currentShop = bestDeal?.shop?.name ?? t("stats.noShop");
    const currentPrice = formatMoney(currentAmount, effectiveCurrency);
    const regularAmount = bestDeal?.regular?.amount;
    const regularPrice = formatMoney(regularAmount, effectiveCurrency);
    const discountPercentage = bestDeal?.cut ?? 0;

    const dealMeta = [drmLabel, platformsLabel].filter(Boolean).join(" · ");
    const expiryLabel = formatDate(bestDeal?.expiry);

    const dealHistoryLow = bestDeal?.historyLow;
    const lowestAmount =
        typeof lowestData?.priceNew === "number"
            ? lowestData.priceNew
            : dealHistoryLow?.amount;
    const lowestShop = lowestData?.shop ?? currentShop;
    const lowestCut =
        lowestData?.cut ??
        (typeof lowestAmount === "number" &&
        typeof regularAmount === "number" &&
        regularAmount > 0
            ? Math.round(((regularAmount - lowestAmount) / regularAmount) * 100)
            : 0);
    const lowestDateLabel = formatDate(
        extractOptionalDate(lowestData) ?? extractOptionalDate(dealHistoryLow)
    );

    let lowComparisonText: string | null = null;
    if (typeof currentAmount === "number" && typeof lowestAmount === "number") {
        if (currentAmount <= lowestAmount) {
            lowComparisonText = t("stats.atOrBelowLow");
        } else {
            const diff = currentAmount - lowestAmount;
            lowComparisonText = t("stats.aboveLow", {
                amount: formatMoney(diff, effectiveCurrency),
            });
        }
    }

    const imageUrl =
        gameInfoData?.assets?.banner600 ??
        gameInfoData?.assets?.boxart ??
        "/placeholder_img.webp";

    const developers = normalizeNames(gameInfoData?.developers);
    const publishers = normalizeNames(gameInfoData?.publishers);
    const releaseLabel = formatReleaseDate(gameInfoData?.releaseDate, (v) =>
        formatDate(v)
    );
    const tags = normalizeNames(gameInfoData?.tags).slice(0, 4);

    const studioMeta = [
        developers.length > 0 ? t("stats.dev", { value: developers.join(", ") }) : null,
        publishers.length > 0 ? t("stats.pub", { value: publishers.join(", ") }) : null,
        releaseLabel ? t("stats.released", { value: releaseLabel }) : null,
        gameInfoData?.earlyAccess ? t("stats.earlyAccess") : null,
    ]
        .filter(Boolean)
        .join(" · ");

    return (
        <>
            <Title className="text-3xl sm:text-4xl lg:text-5xl font-bold mt-2 sm:mt-5 mb-5 sm:mb-9 title">
                {t("stats.title")}
            </Title>
            <Grid numCols={1} numColsMd={2} className="gap-6 md:gap-8 items-start">
                <Col className="flex flex-col gap-3">
                    <div className="rounded-xl overflow-hidden shadow-sm">
                        <MainImage imageUrl={imageUrl} />
                    </div>
                    <div className="pt-1">
                        <Text className="uppercase tracking-wide text-xs">{t("stats.name")}</Text>
                        <Metric className="game-name mt-1 leading-tight break-words">
                            {gameInfoData.title}
                        </Metric>
                        {studioMeta && (
                            <Text className="text-xs mt-1.5 text-slate-600">
                                {studioMeta}
                            </Text>
                        )}
                        {tags.length > 0 && (
                            <div className="flex flex-wrap gap-1.5 mt-2.5">
                                {tags.map((tag) => (
                                    <span
                                        key={tag}
                                        className="inline-flex items-center rounded-full border border-indigo-200/90 bg-indigo-50/90 px-3 py-0.5 text-xs font-semibold text-indigo-700"
                                    >
                                        {tag}
                                    </span>
                                ))}
                            </div>
                        )}
                        {actions}
                    </div>
                </Col>

                <Col className="flex flex-col gap-6">
                    <Card className="w-full p-4 sm:p-6 rounded-xl shadow-sm">
                        <div className="flex items-center justify-between gap-2 mb-1">
                            <Text className="font-medium">{t("stats.currentBest")}</Text>
                            <Text className="font-semibold text-right break-words min-w-0">{currentShop}</Text>
                        </div>

                        {(drmLabel || platformsLabel || voucherCode || storeCount > 0) && (
                            <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
                                <div className="flex flex-wrap items-center gap-1.5">
                                    {drmLabel && (
                                        <span className="rounded-md bg-slate-100 px-2 py-0.5 text-xs font-medium text-slate-700">
                                            {t("stats.drm", { value: drmLabel })}
                                        </span>
                                    )}
                                    {platformsLabel && (
                                        <span className="rounded-md bg-slate-100 px-2 py-0.5 text-xs font-medium text-slate-600">
                                            {platformsLabel}
                                        </span>
                                    )}
                                    {voucherCode && (
                                        <span className="rounded-md bg-amber-50 border border-amber-200 px-2 py-0.5 text-xs font-semibold text-amber-800">
                                            {t("stats.code", { value: voucherCode })}
                                        </span>
                                    )}
                                </div>

                                {storeCount > 0 && (
                                    <Text className="text-xs text-slate-500">
                                        {t(storeCount === 1 ? "stats.storeOne" : "stats.storeMany", {
                                            count: storeCount,
                                        })}
                                    </Text>
                                )}
                            </div>
                        )}

                        {dealMeta && !drmLabel && !platformsLabel && (
                            <Text className="text-xs mb-2">{dealMeta}</Text>
                        )}

                        <div className="flex items-baseline gap-3 my-1">
                            <Metric>{currentPrice}</Metric>
                            {discountPercentage > 0 && typeof regularAmount === "number" && (
                                <Text className="line-through text-sm">{regularPrice}</Text>
                            )}
                        </div>

                        {lowComparisonText && (
                            <Text className="text-xs font-medium text-slate-600 mt-1">
                                {lowComparisonText}
                            </Text>
                        )}

                        {(voucherCode || restrictions.length > 0) && (
                            <div className="mt-2.5 rounded-lg border border-amber-200/80 bg-amber-50/80 px-3 py-2 text-xs text-amber-950 space-y-1">
                                {voucherCode && (
                                    <div className="flex flex-wrap items-center gap-1.5">
                                        <span className="font-semibold">{t("stats.promoCode")}</span>
                                        <code className="rounded bg-white px-1.5 py-0.5 font-mono text-[11px] font-semibold text-amber-900 border border-amber-200">
                                            {voucherCode}
                                        </code>
                                        {voucherDiscountLabel && (
                                            <span className="text-[11px] font-medium text-amber-800">
                                                {t("stats.promoExtra", { value: voucherDiscountLabel })}
                                            </span>
                                        )}
                                    </div>
                                )}
                                {restrictions.length > 0 && (
                                    <p className="text-[11px] text-amber-900/90">
                                        <span className="font-semibold">{t("stats.restrictions")}</span>{" "}
                                        {restrictions.join(" · ")}
                                    </p>
                                )}
                            </div>
                        )}

                        <div className="flex items-center justify-between mt-3 mb-2 gap-2">
                            <Text className="text-xs">
                                {discountPercentage > 0
                                    ? t("stats.percentOff", { pct: discountPercentage })
                                    : t("stats.regularPrice")}
                                {expiryLabel
                                    ? ` · ${t("stats.ends", { date: expiryLabel })}`
                                    : ""}
                            </Text>
                            {bestDeal?.url && (
                                <a
                                    href={bestDeal.url}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="text-xs font-semibold hover:underline shrink-0"
                                >
                                    {t("stats.goToStore")}
                                </a>
                            )}
                        </div>

                        <PercentageBar percentage={discountPercentage} />
                    </Card>

                    <Card className="w-full p-4 sm:p-6 rounded-xl shadow-sm">
                        <div className="flex items-center justify-between gap-2 mb-2">
                            <Text className="font-medium">{t("stats.lowest")}</Text>
                            <Text className="font-semibold text-right break-words min-w-0">{lowestShop}</Text>
                        </div>

                        <Metric className="my-1">
                            {formatMoney(lowestAmount, effectiveCurrency)}
                        </Metric>

                        <Text className="mt-3 mb-2 text-xs">
                            {lowestCut > 0
                                ? t("stats.historicalDiscount", { pct: lowestCut })
                                : t("stats.noDiscount")}
                            {lowestDateLabel
                                ? ` · ${t("stats.recorded", { date: lowestDateLabel })}`
                                : ""}
                        </Text>

                        <PercentageBar percentage={lowestCut} />
                    </Card>
                </Col>
            </Grid>
        </>
    );
}