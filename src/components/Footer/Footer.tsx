import { useI18n } from "../../i18n/I18nProvider";

export function Footer() {
	const { t } = useI18n();

	return (
		<footer className="relative z-10 mt-14 sm:mt-20 border-t border-slate-200/80 pt-6 pb-8 text-xs text-slate-500">
			<div className="flex flex-wrap items-center justify-between gap-3">
				<p>
					{t("footer.prefix")}{" "}
					<a
						href="https://isthereanydeal.com"
						target="_blank"
						rel="noopener noreferrer"
						className="font-medium text-indigo-600 hover:text-indigo-700 underline underline-offset-4 transition-colors"
					>
						IsThereAnyDeal
					</a>
					.
				</p>
				<p className="text-slate-400">SaveSphere</p>
			</div>
		</footer>
	);
}