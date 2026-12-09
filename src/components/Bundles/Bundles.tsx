import { Card, Text, Title } from "@tremor/react";
import type { BundleItem, BundlesData } from "../../types";
import { CurrencyCode } from "../../utils/currency";
import { Bundle } from "./Bundle/Bundle"

interface Props {
    bundles: BundleItem[] | BundlesData | undefined | null;
    currency?: CurrencyCode;
}

function normalizeBundles(input: Props["bundles"]): BundleItem[] {
    if (!input) return [];
    if (Array.isArray(input)) return input;
    if (Array.isArray(input.bundles)) return input.bundles;
    return [];
}

export function Bundles({ bundles, currency = "EUR" }: Props) {
    const bundleList = normalizeBundles(bundles);

    return (
        <>
            <Title className="text-5xl font-bold mt-20 title mb-9">BUNDLES</Title>
            <Card className="p-6 rounded-xl shadow-sm">
                <div className="mb-5">
                    <h3 className="text-tremor-title text-tremor-content-strong dark:text-dark-tremor-content-strong font-bold">
                        Active & recent bundles
                    </h3>
                    <Text className="text-xs mt-1">
                        Pack listings, stores, tiers, and expiration details
                    </Text>
                </div>

                {bundleList.length === 0 ? (
                    <div className="rounded-lg border border-dashed border-slate-200 bg-slate-50/70 px-4 py-8 text-center">
                        <Text className="text-sm font-medium text-slate-600">
                            No bundles available at the moment.
                        </Text>
                        <Text className="text-xs text-slate-500 mt-1">
                            Check back later or try another game title.
                        </Text>
                    </div>
                ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        {bundleList.map((item, index) => (
                            <Bundle
                                key={`${item.id ?? item.title}-${index}`}
                                bundle={item}
                                currency={currency}
                            />
                        ))}
                    </div>
                )}
            </Card>
        </>
    );
}