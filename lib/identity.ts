import { REQUIRED_IDENTITY_FIELDS } from "@/lib/constants";
import type {
	EgoGiftResponse,
	IdentityInfo,
	IdentityMap,
} from "@/types/identity";

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:3000";
const GIFT_KEYS = ["EGOGift", "egoGift", "EgoGift", "egogift"];

type IdentityPayload = Record<
	(typeof REQUIRED_IDENTITY_FIELDS)[number],
	string
>;

export async function fetchIdentityMap(): Promise<IdentityMap> {
	const response = await fetch(`${API_BASE_URL}/identity`, {
		cache: "no-store",
	});
	if (!response.ok) {
		throw new Error("인격 데이터를 불러오지 못했습니다.");
	}
	return response.json();
}

export async function requestEgoGift(
	payload: IdentityPayload,
): Promise<Record<string, unknown>> {
	const response = await fetch(`${API_BASE_URL}/identity`, {
		method: "POST",
		headers: {
			"Content-Type": "application/json",
		},
		body: JSON.stringify(payload),
	});

	if (!response.ok) {
		throw new Error("EGOGift 요청이 실패했습니다.");
	}

	const data: EgoGiftResponse | Record<string, unknown> = await response.json();
	const normalized = normalizeEgoGift(extractEgoGift(data) ?? data);
	return normalized;
}

export function pickIdentityPayload(identity?: IdentityInfo): IdentityPayload {
	if (!identity) {
		throw new Error("인격 정보를 먼저 선택하세요.");
	}

	return REQUIRED_IDENTITY_FIELDS.reduce<IdentityPayload>((acc, key) => {
		const value = identity[key];
		if (!value) {
			throw new Error(`${key} 정보가 비어 있습니다.`);
		}
		acc[key] = value;
		return acc;
	}, {} as IdentityPayload);
}

function extractEgoGift(value: unknown): unknown {
	if (!value || typeof value !== "object") return undefined;

	for (const key of GIFT_KEYS) {
		if (Object.prototype.hasOwnProperty.call(value, key)) {
			return (value as Record<string, unknown>)[key];
		}
	}

	if ("data" in (value as Record<string, unknown>)) {
		const nested = extractEgoGift((value as Record<string, unknown>).data);
		if (nested !== undefined) return nested;
	}

	if ("result" in (value as Record<string, unknown>)) {
		return extractEgoGift((value as Record<string, unknown>).result);
	}

	return undefined;
}

function normalizeEgoGift(value: unknown): Record<string, unknown> {
	if (!value) return {};

	if (Array.isArray(value)) {
		return value.reduce<Record<string, unknown>>((acc, item, index) => {
			if (item && typeof item === "object" && !Array.isArray(item)) {
				const [key, val] =
					Object.entries(item as Record<string, unknown>)[0] ?? [];
				if (key) {
					acc[key] = val;
					return acc;
				}
			}
			acc[`분류 ${index + 1}`] = item;
			return acc;
		}, {});
	}

	if (typeof value === "object") {
		return value as Record<string, unknown>;
	}

	return { 결과: value };
}
