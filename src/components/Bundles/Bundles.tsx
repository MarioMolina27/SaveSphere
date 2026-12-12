import { Card, Text, Title } from "@tremor/react";
import type { BundleItem, BundlesData } from "../../types";
import { CurrencyCode } from "../../utils/currency";
import { useI18n } from "../../i18n/I18nProvider";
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
    const { t } = useI18n();
    const bundleList = normalizeBundles(bundles);

    return (
        <>
            <Title className="text-3xl sm:text-4xl lg:text-5xl font-bold mt-12 sm:mt-20 title mb-5 sm:mb-9">
                {t("bundles.title")}
            </Title>
            <Card className="p-4 sm:p-6 rounded-xl shadow-sm">
                <div className="mb-5">
                    <h3 className="text-tremor-title text-tremor-content-strong dark:text-dark-tremor-content-strong font-bold">
                        {t("bundles.subtitle")}
                    </h3>
                    <Text className="text-xs mt-1">
                        {t("bundles.hint")}
                    </Text>
                </div>

                {bundleList.length === 0 ? (
                    <div className="rounded-lg border border-dashed border-slate-200 bg-slate-50/70 px-4 py-8 text-center">
                        <Text className="text-sm font-medium text-slate-600">
                            {t("bundles.empty")}
                        </Text>
                        <Text className="text-xs text-slate-500 mt-1">
                            {t("bundles.emptyHint")}
                        </Text>
                    </div>
                ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        {bundleList.map((item, index) => (
                            <Bundle
                                key={`${item.id ?? item.title}-${index}`}
                                bundle={item}
                                currency={currency}
                                index={index}
                            />
                        ))}
                    </div>
                )}
            </Card>
        </>
    );
}