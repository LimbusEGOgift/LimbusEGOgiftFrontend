import { SiteHeader } from "@/components/site-header";
import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";

const inter = Inter({ subsets: ["latin"] });

export const metadata: Metadata = {
	title: "Limbus E.G.O Gift Console",
	description: "Next.js 기반의 프론트엔드 토대",
};

export default function RootLayout({
	children,
}: { children: React.ReactNode }) {
	return (
		<html lang="ko" className="bg-limbus-white text-limbus-purple">
			<body className={`${inter.className} min-h-screen bg-limbus-white`}>
				<SiteHeader />
				<main className="bg-limbus-white text-limbus-purple">{children}</main>
			</body>
		</html>
	);
}
