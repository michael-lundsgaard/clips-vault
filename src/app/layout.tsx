import type { Metadata } from "next";
import { QueryProvider } from "@/components/providers/QueryProvider";
import { AuthProvider } from "@/components/providers/AuthProvider";
import { Header } from "@/components/organisms/Header";
import { Footer } from "@/components/organisms/Footer";
import "./globals.css";

export const metadata: Metadata = {
	title: "Clips Vault",
	description: "A simple video vault for friends",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
	return (
		<html lang="en">
			<body className="min-h-screen bg-gray-50 flex flex-col">
				<QueryProvider>
					<AuthProvider>
						<Header />
						<main className="flex-1">{children}</main>
						<Footer />
					</AuthProvider>
				</QueryProvider>
			</body>
		</html>
	);
}
