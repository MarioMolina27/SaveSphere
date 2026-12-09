import { Card, Metric, Text, ProgressBar, Grid, Col, Title } from "@tremor/react";
import { MainImage } from "../MainImage/MainImage";
import { CurrentData, LowestData, GameInfo } from "../../types";

interface Props {
    currentData: CurrentData;
    lowestData: LowestData | undefined;
    gameInfoData: GameInfo;
}

export function GameStadistics({ currentData, lowestData, gameInfoData }: Props) {
    const rawGames: any[] = Array.isArray(currentData?.game) ? currentData.game : [];
    const deals: any[] = [...(rawGames[0]?.deals ?? [])].sort(
        (a, b) => (a?.price?.amount ?? Infinity) - (b?.price?.amount ?? Infinity)
    );
    const bestDeal = deals[0];

    const currency = bestDeal?.price?.currency ?? "USD";
    const formatPrice = (amount?: number) =>
        typeof amount === "number"
            ? new Intl.NumberFormat("es-ES", { style: "currency", currency }).format(amount)
            : "none";

    const currentShop = bestDeal?.shop?.name ?? "none";
    const currentPrice = formatPrice(bestDeal?.price?.amount);
    const regularPrice = formatPrice(bestDeal?.regular?.amount);
    const discountPercentage = bestDeal?.cut ?? 0;

    const imageUrl =
        (gameInfoData as any)?.assets?.banner600 ??
        (gameInfoData as any)?.assets?.boxart ??
        "/placeholder_img.webp";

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
                    </div>
                </Col>

                <Col className="flex flex-col gap-6">
                    <Card className="w-full p-6 rounded-xl shadow-sm">
                        <div className="flex items-center justify-between gap-2 mb-2">
                            <Text className="font-medium">Current best price</Text>
                            <Text className="font-semibold">{currentShop}</Text>
                        </div>

                        <div className="flex items-baseline gap-3 my-1">
                            <Metric>{currentPrice}</Metric>
                            {discountPercentage > 0 && regularPrice !== "none" && (
                                <Text className="line-through text-sm">{regularPrice}</Text>
                            )}
                        </div>

                        <div className="flex items-center justify-between mt-3 mb-2">
                            <Text className="text-xs">
                                {discountPercentage > 0 ? `${discountPercentage}% off` : "Regular price"}
                            </Text>
                            {bestDeal?.url && (
                                <a
                                    href={bestDeal.url}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="text-xs font-semibold hover:underline"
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
                            <Text className="font-semibold">{lowestData?.shop ?? "none"}</Text>
                        </div>

                        <Metric className="my-1">{formatPrice(lowestData?.priceNew)}</Metric>

                        <Text className="mt-3 mb-2 text-xs">
                            {lowestData?.cut
                                ? `${lowestData.cut}% historical discount`
                                : "No discount recorded"}
                        </Text>

                        <ProgressBar value={lowestData?.cut ?? 0} color="slate" className="mt-2" />
                    </Card>
                </Col>
            </Grid>
        </>
    );
}