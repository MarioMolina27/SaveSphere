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
    const firstDeal = rawGames[0]?.deals?.[0];

    const currentShop = firstDeal?.shop?.name ?? "none";
    const currentPrice = firstDeal?.price?.amount;
    const discountPercentage = firstDeal?.cut ?? 0;

    const imageUrl =
        (gameInfoData as any)?.assets?.banner600 ??
        (gameInfoData as any)?.assets?.boxart ??
        "/placeholder_img.webp";

    return (
        <>
            <Title className="text-5xl font-bold mt-5 mb-9 title">GAME STADISTICS</Title>
            <Grid numCols={2} className="gap-6">
                <Col>
                    <MainImage imageUrl={imageUrl} />
                    <Text className="mt-2">Name</Text>
                    <Metric className="game-name">{gameInfoData.title}</Metric>
                </Col>
                <Col>
                    <Card className="max-w-xs mx-auto mb-7">
                        <Text>Current price - {currentShop}</Text>
                        <Metric>{currentPrice ?? "none"}</Metric>
                        <ProgressBar percentageValue={discountPercentage} color="slate" className="mt-3" />
                    </Card>

                    <Card className="max-w-xs mx-auto">
                        <Text>Lowest price - {lowestData?.shop ?? "none"}</Text>
                        <Metric>{lowestData?.priceNew ?? "none"}</Metric>
                        <ProgressBar percentageValue={lowestData?.cut ?? 0} color="slate" className="mt-3" />
                    </Card>
                </Col>
            </Grid>
        </>
    );
}