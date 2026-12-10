import { useI18n } from "../../i18n/I18nProvider";
import "./MainImage.css";

interface Props {
    imageUrl?: string;
}

export function MainImage({ imageUrl }: Props) {
    const { t } = useI18n();
    return (
        <img
            src={imageUrl || "/placeholder_img.webp"}
            alt={t("stats.coverAlt")}
            className="w-full h-full object-cover block"
            onError={(e) => {
                e.currentTarget.src = "/placeholder_img.webp";
            }}
        />
    );
}