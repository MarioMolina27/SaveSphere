import { BarList, Bold, Card, Flex, Text, Title } from "@tremor/react";
import { CurrentData } from "../../types";

interface Props {
    currentData: CurrentData;
}

interface DealItem {
    shop?: { name?: string };
    price?: { amount?: number };
}

interface PriceGameEntry {
    deals?: DealItem[];
}

export function PriceChart({ currentData }: Props) {
    const rawGames: PriceGameEntry[] = Array.isArray(currentData?.game)
        ? currentData.game
        : [];

    const firstGameDeals = rawGames[0]?.deals ?? [];

    const gameData = firstGameDeals
        .filter((deal) => deal?.shop?.name && typeof deal?.price?.amount === "number")
        .map((deal) => ({
            name: deal.shop!.name!,
            value: deal.price!.amount!,
        }));

    return (
        <>
            <Title className="text-5xl font-bold mt-20 title mb-9">PRICES</Title>
            <Card>
                <h3 className="text-tremor-title text-tremor-content-strong dark:text-dark-tremor-content-strong font-bold mb-3">
                    Data of all stores
                </h3>

                <Flex>
                    <Text>
                        <Bold>Shop</Bold>
                    </Text>
                    <Text>
                        <Bold>Prices</Bold>
                    </Text>
                </Flex>
                {gameData.length > 0 ? (
                    <BarList data={gameData} className="mt-2" color="indigo" />
                ) : (
                    <Text className="mt-4">No store prices available.</Text>
                )}
            </Card>
        </>
    );
}