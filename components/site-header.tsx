"use client";

import clsx from "clsx";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";

const navLinks = [{ label: "인격", href: "/identity" }];

export function SiteHeader() {
	const pathname = usePathname();
	const router = useRouter();

	return (
		<header className="sticky top-0 z-20 border-b border-limbus-lavender/30 bg-white/90 backdrop-blur">
			<div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-4 sm:px-12">
				<button
					type="button"
					onClick={() => router.push("/")}
					className="text-2xl font-semibold text-limbus-purple transition hover:text-limbus-plum"
				>
					Limbus E.G.O Gift
				</button>
				<nav className="flex items-center gap-3">
					{navLinks.map((link) => (
						<Link
							key={link.href}
							href={link.href}
							className={clsx(
								"rounded-full px-4 py-2 text-sm font-semibold transition",
								pathname === link.href
									? "bg-limbus-purple text-white"
									: "text-limbus-plum hover:bg-limbus-lavender/30",
							)}
						>
							{link.label}
						</Link>
					))}
				</nav>
			</div>
		</header>
	);
}
