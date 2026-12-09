import { BarList, Bold, Card, Flex, Text, Title } from "@tremor/react";
import { CurrentData } from "../../types";

interface Props {
    currentData: CurrentData;
}

interface DealItem {
    shop?: { name?: string };
    price?: { amount?: number; currency?: string };
    drm?: { name?: string }[];
    url?: string;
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
        .sort((a, b) => a.price!.amount! - b.price!.amount!)
        .map((deal) => {
            const drmLabel = deal.drm?.length
                ? ` · ${deal.drm.map((d) => d.name).join(", ")}`
                : "";

            return {
                name: `${deal.shop!.name!}${drmLabel}`,
                value: deal.price!.amount!,
                href: deal.url,
                target: "_blank",
            };
        });

    const currency = firstGameDeals[0]?.price?.currency ?? "USD";

    const formatPrice = (value: number) =>
        new Intl.NumberFormat("es-ES", {
            style: "currency",
            currency,
        }).format(value);

    return (
        <>
            <Title className="text-5xl font-bold mt-20 title mb-9">PRICES</Title>
            <Card className="p-6 rounded-xl shadow-sm">
                <div className="mb-5">
                    <h3 className="text-tremor-title text-tremor-content-strong dark:text-dark-tremor-content-strong font-bold">
                        Data of all stores
                    </h3>
                    <Text className="text-xs mt-1">Click any store row to open the offer</Text>
                </div>

                <Flex className="pb-2 border-b">
                    <Text>
                        <Bold>Shop & DRM</Bold>
                    </Text>
                    <Text>
                        <Bold>Prices</Bold>
                    </Text>
                </Flex>

                {gameData.length > 0 ? (
                    <BarList
                        data={gameData}
                        valueFormatter={formatPrice}
                        className="mt-4"
                        color="indigo"
                    />
                ) : (
                    <Text className="mt-4">No store prices available.</Text>
                )}
            </Card>
        </>
    );
}