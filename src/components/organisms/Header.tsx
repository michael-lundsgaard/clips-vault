"use client";

import { Button } from "@/components/atoms/Button";
import { useAuthStore } from "@/stores/auth-store";
import { signInWithPopup, signOut, GoogleAuthProvider } from "firebase/auth";
import { auth } from "@/lib/firebase/client";
import { LogIn, LogOut, User, Video } from "lucide-react";
import Link from "next/link";

export function Header() {
	const { user, isAuthenticated, isLoading } = useAuthStore();

	const handleSignIn = () => {
		signInWithPopup(auth, new GoogleAuthProvider());
	};

	const handleSignOut = () => {
		signOut(auth);
	};

	return (
		<header className="bg-white border-b border-gray-200">
			<div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
				<div className="flex justify-between items-center h-16">
					{/* Logo */}
					<Link href="/" className="flex items-center space-x-2">
						<Video className="h-8 w-8 text-blue-600" />
						<span className="text-xl font-bold text-gray-900">Clips Vault</span>
					</Link>

					{/* Navigation */}
					{isAuthenticated && (
						<nav className="hidden md:flex items-center space-x-6">
							<Link
								href="/dashboard"
								className="text-gray-600 hover:text-gray-900 px-3 py-2 text-sm font-medium"
							>
								Dashboard
							</Link>
							<Link
								href="/upload"
								className="text-gray-600 hover:text-gray-900 px-3 py-2 text-sm font-medium"
							>
								Upload
							</Link>
						</nav>
					)}

					{/* Auth Actions */}
					<div className="flex items-center space-x-4">
						{isLoading ? (
							<div className="animate-pulse bg-gray-200 h-8 w-20 rounded"></div>
						) : isAuthenticated ? (
							<>
								<div className="flex items-center space-x-2 text-sm text-gray-600">
									<User className="h-4 w-4" />
									<span>{user?.email}</span>
								</div>
								<Button variant="ghost" size="sm" onClick={handleSignOut}>
									<LogOut className="h-4 w-4 mr-2" />
									Sign Out
								</Button>
							</>
						) : (
							<Button onClick={handleSignIn}>
								<LogIn className="h-4 w-4 mr-2" />
								Sign In
							</Button>
						)}
					</div>
				</div>
			</div>
		</header>
	);
}
