"use client";

import { useAuthStore } from "@/stores/auth-store";
import { auth } from "@/lib/firebase/client";
import { onAuthStateChanged } from "firebase/auth";
import { useEffect } from "react";

interface AuthProviderProps {
	children: React.ReactNode;
}

export function AuthProvider({ children }: AuthProviderProps) {
	const { setUser, setLoading } = useAuthStore();

	useEffect(() => {
		setLoading(true);

		const unsubscribe = onAuthStateChanged(auth, async (user) => {
			setUser(user);

			if (user) {
				try {
					const idToken = await user.getIdToken(true);

					// Send the ID token to the server to create a session
					await fetch("/api/auth/session", {
						method: "POST",
						headers: { "Content-Type": "application/json" },
						body: JSON.stringify({ idToken }),
					});
				} catch (error) {
					console.error("Error creating session:", error);
				}
			}

			setLoading(false);
		});

		return () => unsubscribe();
	}, [setUser, setLoading]);

	return <>{children}</>;
}
