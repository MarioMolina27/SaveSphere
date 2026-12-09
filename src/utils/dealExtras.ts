export interface DealExtraInfo {
	voucherCode: string | null;
	voucherDiscountLabel: string | null;
	restrictions: string[];
}

export function extractDealExtraInfo(deal: unknown): DealExtraInfo {
	if (!deal || typeof deal !== "object") {
		return {
			voucherCode: null,
			voucherDiscountLabel: null,
			restrictions: [],
		};
	}

	const record = deal as Record<string, unknown>;

	let voucherCode: string | null = null;
	let voucherDiscountLabel: string | null = null;

	if (record.voucher && typeof record.voucher === "object") {
		const voucherObj = record.voucher as Record<string, unknown>;
		if (typeof voucherObj.code === "string" && voucherObj.code.trim().length > 0) {
			voucherCode = voucherObj.code.trim();
		}
		if (typeof voucherObj.discount === "number" && voucherObj.discount > 0) {
			voucherDiscountLabel = `-${voucherObj.discount}%`;
		} else if (typeof voucherObj.amount === "number" && voucherObj.amount > 0) {
			voucherDiscountLabel = `-${voucherObj.amount}`;
		}
	} else if (typeof record.voucher === "string" && record.voucher.trim().length > 0) {
		voucherCode = record.voucher.trim();
	}

	const restrictions: string[] = [];
	const rawRestrictions = record.restrictions;

	if (Array.isArray(rawRestrictions)) {
		for (const item of rawRestrictions) {
			if (typeof item === "string" && item.trim().length > 0) {
				restrictions.push(item.trim());
			} else if (item && typeof item === "object") {
				const name = (item as Record<string, unknown>).name;
				if (typeof name === "string" && name.trim().length > 0) {
					restrictions.push(name.trim());
				}
			}
		}
	} else if (typeof rawRestrictions === "string" && rawRestrictions.trim().length > 0) {
		restrictions.push(rawRestrictions.trim());
	}

	return {
		voucherCode,
		voucherDiscountLabel,
		restrictions,
	};
}