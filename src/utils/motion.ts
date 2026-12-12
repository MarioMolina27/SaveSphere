import type { CSSProperties } from "react";

/**
 * Retardo escalonado para listas: el elemento `index` empieza `step` ms después
 * que el anterior. `max` limita la cascada para que las listas largas no tarden.
 *
 *   <li className="animate-fade-up" style={stagger(index)} />
 */
export function stagger(index: number, step = 40, max = 12): CSSProperties {
	return { animationDelay: `${Math.min(index, max) * step}ms` };
}

/** true si el usuario ha pedido reducir el movimiento en su sistema */
export function prefersReducedMotion(): boolean {
	return (
		typeof window !== "undefined" &&
		typeof window.matchMedia === "function" &&
		window.matchMedia("(prefers-reduced-motion: reduce)").matches
	);
}
