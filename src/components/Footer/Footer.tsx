import { useI18n } from "../../i18n/I18nProvider";

const GITHUB_URL = "https://github.com/MarioMolina27";
const GITHUB_USER = "MarioMolina27";

function GitHubIcon() {
	return (
		<svg viewBox="0 0 16 16" className="h-4 w-4 shrink-0" fill="currentColor" aria-hidden="true">
			<path d="M8 0C3.58 0 0 3.58 0 8c0 3.54 2.29 6.53 5.47 7.59.4.07.55-.17.55-.38 0-.19-.01-.82-.01-1.49-2.01.37-2.53-.49-2.69-.94-.09-.23-.48-.94-.82-1.13-.28-.15-.68-.52-.01-.53.63-.01 1.08.58 1.23.82.72 1.21 1.87.87 2.33.66.07-.52.28-.87.51-1.07-1.78-.2-3.64-.89-3.64-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82.64-.18 1.32-.27 2-.27.68 0 1.36.09 2 .27 1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.27.82 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48 0 1.07-.01 1.93-.01 2.2 0 .21.15.46.55.38A8.013 8.013 0 0016 8c0-4.42-3.58-8-8-8z" />
		</svg>
	);
}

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

				<div className="flex items-center gap-3">
					<span className="text-slate-400">SaveSphere</span>
					<a
						href={GITHUB_URL}
						target="_blank"
						rel="noopener noreferrer"
						aria-label={t("footer.githubAria")}
						className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-white/90 px-3 py-1.5 font-medium text-slate-600 shadow-sm transition hover:border-slate-300 hover:text-slate-900 hover:shadow-md active:scale-95 focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500"
					>
						<GitHubIcon />
						{GITHUB_USER}
					</a>
				</div>
			</div>
		</footer>
	);
}
