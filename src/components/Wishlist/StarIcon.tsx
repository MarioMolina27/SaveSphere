export function StarIcon({
	filled = false,
	className = "h-4 w-4",
}: {
	filled?: boolean;
	className?: string;
}) {
	return (
		<svg
			viewBox="0 0 24 24"
			className={className}
			fill={filled ? "currentColor" : "none"}
			stroke="currentColor"
			strokeWidth="2"
			strokeLinejoin="round"
			aria-hidden="true"
		>
			<path d="m12 3 2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1L3.2 9.5l6.1-.9L12 3z" />
		</svg>
	);
}
