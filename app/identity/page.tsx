"use client";

import {
	EGOGIFT_CATEGORY_LABELS,
	REQUIRED_IDENTITY_FIELDS,
	SINNER_LABELS,
} from "@/lib/constants";
import {
	fetchIdentityMap,
	pickIdentityPayload,
	requestEgoGift,
} from "@/lib/identity";
import type { IdentityInfo, IdentityMap } from "@/types/identity";
import { useCallback, useEffect, useMemo, useState } from "react";

export default function IdentityPage() {
	const [identityMap, setIdentityMap] = useState<IdentityMap | null>(null);
	const [loading, setLoading] = useState(true);
	const [error, setError] = useState<string>();
	const [selectedSinner, setSelectedSinner] = useState("");
	const [selectedIdentity, setSelectedIdentity] = useState("");
	const [result, setResult] = useState<Record<string, unknown>>();
	const [submitting, setSubmitting] = useState(false);
	const [submitError, setSubmitError] = useState<string>();

	const refresh = useCallback(async () => {
		setLoading(true);
		setError(undefined);
		setResult(undefined);
		try {
			const data = await fetchIdentityMap();
			setIdentityMap(data);
		} catch (err) {
			const message =
				err instanceof Error ? err.message : "알 수 없는 오류가 발생했습니다.";
			setError(message);
		} finally {
			setLoading(false);
		}
	}, []);

	useEffect(() => {
		void refresh();
	}, [refresh]);

	useEffect(() => {
		if (!identityMap) return;
		const sinners = Object.keys(identityMap);
		if (sinners.length === 0) {
			setSelectedSinner("");
			return;
		}
		setSelectedSinner((prev) =>
			prev && identityMap[prev] ? prev : sinners[0],
		);
	}, [identityMap]);

	useEffect(() => {
		if (!identityMap || !selectedSinner) return;
		const identities = Object.keys(identityMap[selectedSinner] ?? {});
		if (identities.length === 0) {
			setSelectedIdentity("");
			return;
		}
		setSelectedIdentity((prev) =>
			prev && identityMap[selectedSinner]?.[prev] ? prev : identities[0],
		);
	}, [identityMap, selectedSinner]);

	const selectedIdentityData: IdentityInfo | undefined = useMemo(() => {
		if (!identityMap || !selectedSinner || !selectedIdentity) return undefined;
		return identityMap[selectedSinner]?.[selectedIdentity];
	}, [identityMap, selectedIdentity, selectedSinner]);

	const visibleSinners = useMemo(
		() => Object.keys(identityMap ?? {}),
		[identityMap],
	);
	const visibleIdentities = useMemo(() => {
		if (!identityMap || !selectedSinner) return [];
		return Object.keys(identityMap[selectedSinner] ?? {});
	}, [identityMap, selectedSinner]);

	const handleSubmit = async () => {
		if (!selectedIdentityData) {
			setSubmitError("인격을 선택한 후 다시 시도하세요.");
			return;
		}

		try {
			const payload = pickIdentityPayload(selectedIdentityData);
			setSubmitting(true);
			setSubmitError(undefined);
			const payloadResult = await requestEgoGift(payload);
			setResult(payloadResult);
		} catch (err) {
			const message =
				err instanceof Error ? err.message : "알 수 없는 오류가 발생했습니다.";
			setSubmitError(message);
		} finally {
			setSubmitting(false);
		}
	};

	return (
		<section className="mx-auto flex max-w-6xl flex-col gap-8 px-6 py-16 sm:px-12">
			<header className="rounded-3xl border border-limbus-lavender/40 bg-white p-8">
				<p className="text-sm uppercase tracking-[0.3em] text-limbus-plum/60">
					identity
				</p>
				<div className="mt-4 flex flex-wrap items-end justify-between gap-4">
					<div>
						<h1 className="text-3xl font-semibold text-limbus-purple">
							인격 탐색
						</h1>
					</div>
					<button
						type="button"
						onClick={() => refresh()}
						className="rounded-full border border-limbus-lavender/70 px-4 py-2 text-sm font-semibold text-limbus-plum hover:bg-limbus-lavender/20"
						disabled={loading}
					>
						{loading ? "불러오는 중..." : "다시 불러오기"}
					</button>
				</div>
			</header>

			{error && (
				<div className="rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
					{error}
				</div>
			)}

			{identityMap && visibleSinners.length === 0 && !loading && (
				<div className="rounded-2xl border border-limbus-lavender/30 bg-white px-4 py-6 text-center text-limbus-plum/70">
					등록된 인격 정보가 없습니다.
				</div>
			)}

			{identityMap && visibleSinners.length > 0 && (
				<form className="grid gap-4 rounded-3xl border border-limbus-lavender/50 bg-white p-6 md:grid-cols-[1fr_1fr_auto]">
					<label className="flex flex-col gap-2 text-sm text-limbus-plum/80">
						수감자
						<div className="relative">
							<select
								value={selectedSinner}
								onChange={(event) => setSelectedSinner(event.target.value)}
								className="w-full appearance-none rounded-2xl border border-limbus-lavender/60 bg-white px-4 py-3 pr-12 text-base text-limbus-purple focus:outline-none"
							>
								{visibleSinners.map((sinner) => (
									<option key={sinner} value={sinner}>
										{SINNER_LABELS[sinner] ?? sinner}
									</option>
								))}
							</select>
							<span className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-lg text-limbus-plum/70">
								▾
							</span>
						</div>
					</label>

					<label className="flex flex-col gap-2 text-sm text-limbus-plum/80">
						인격
						<div className="relative">
							<select
								value={selectedIdentity}
								onChange={(event) => setSelectedIdentity(event.target.value)}
								className="w-full appearance-none rounded-2xl border border-limbus-lavender/60 bg-white px-4 py-3 pr-12 text-base text-limbus-purple focus:outline-none"
							>
								{visibleIdentities.map((identity) => (
									<option key={identity} value={identity}>
										{identity}
									</option>
								))}
							</select>
							<span className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-lg text-limbus-plum/70">
								▾
							</span>
						</div>
					</label>

					<div className="flex items-end">
						<button
							type="button"
							onClick={handleSubmit}
							disabled={submitting}
							className="w-full rounded-2xl bg-limbus-purple px-6 py-3 text-white transition hover:bg-limbus-plum disabled:opacity-60"
						>
							{submitting ? "요청 중..." : "탐색"}
						</button>
					</div>
				</form>
			)}

			{submitError && (
				<div className="rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
					{submitError}
				</div>
			)}

			{(selectedIdentityData || result) && (
				<div className="space-y-6">
					{selectedIdentityData && (
						<section className="space-y-4 rounded-3xl border border-limbus-lavender/50 bg-white p-6">
							<header className="flex flex-wrap items-center justify-between gap-4">
								<div>
									<h2 className="text-xl font-semibold text-limbus-purple">
										선택된 인격 정보
									</h2>
								</div>
							</header>
							<ul className="grid gap-3 md:grid-cols-3">
								{REQUIRED_IDENTITY_FIELDS.map((field) => (
									<li
										key={field}
										className="rounded-2xl border border-limbus-lavender/40 bg-limbus-lavender/10 px-4 py-3 text-sm"
									>
										<p className="text-xs uppercase tracking-[0.3em] text-limbus-plum/70">
											{field}
										</p>
										<p className="mt-1 text-limbus-purple">
											{formatValue(selectedIdentityData[field])}
										</p>
									</li>
								))}
							</ul>
						</section>
					)}

					{result && (
						<section className="space-y-4 rounded-3xl border border-limbus-lavender/50 bg-white p-6">
							<header>
								<h2 className="text-xl font-semibold text-limbus-purple">
									E.G.O Gift
								</h2>
							</header>
							<div className="grid gap-4">
								{Object.entries(result).map(([category, details]) => (
									<article
										key={category}
										className="rounded-2xl border border-limbus-lavender/40 bg-limbus-lavender/10 p-4"
									>
										<h3 className="text-base font-semibold text-limbus-purple">
											{translateGiftCategory(category)}
										</h3>
										{renderDetails(details)}
									</article>
								))}
							</div>
						</section>
					)}
				</div>
			)}
		</section>
	);
}

function renderDetails(details: unknown) {
	if (details && typeof details === "object" && !Array.isArray(details)) {
		const entries = Object.entries(details as Record<string, unknown>);
		return (
			<dl className="mt-3 space-y-2 text-sm text-limbus-plum/90">
				{entries.map(([key, value]) => (
					<div key={key}>
						<dt className="text-xs uppercase tracking-[0.3em] text-limbus-plum/60">
							{key}
						</dt>
						<dd className="text-limbus-purple">{formatValue(value)}</dd>
					</div>
				))}
			</dl>
		);
	}

	return (
		<p className="mt-3 text-sm text-limbus-purple">{formatValue(details)}</p>
	);
}

function formatValue(value: unknown): string {
	if (Array.isArray(value)) {
		return value.map((item) => formatValue(item)).join(", ");
	}
	if (typeof value === "string") return value;
	if (typeof value === "number" || typeof value === "boolean")
		return String(value);
	if (!value) return "정보 없음";
	try {
		return JSON.stringify(value);
	} catch {
		return "정보 없음";
	}
}

function translateGiftCategory(key?: string) {
	if (!key) return "정보 없음";
	return EGOGIFT_CATEGORY_LABELS[key] ?? key;
}
