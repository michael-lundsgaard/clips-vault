import { NextRequest, NextResponse } from "next/server";
import { adminAuth } from "@/lib/firebase/server";
import { cookies } from "next/headers";

export async function POST(request: NextRequest) {
	try {
		const { idToken } = await request.json();

		if (!idToken) {
			return NextResponse.json({ error: "ID token is required" }, { status: 400 });
		}

		// Verify the ID token
		const decodedToken = await adminAuth.verifyIdToken(idToken);

		// Create session cookie (5 days)
		const expiresIn = 60 * 60 * 24 * 5 * 1000;
		const sessionCookie = await adminAuth.createSessionCookie(idToken, { expiresIn });

		// Set the session cookie
		const cookieStore = await cookies();
		cookieStore.set("session", sessionCookie, {
			maxAge: expiresIn,
			httpOnly: true,
			secure: process.env.NODE_ENV === "production",
			sameSite: "lax",
		});

		return NextResponse.json({
			success: true,
			user: {
				uid: decodedToken.uid,
				email: decodedToken.email,
			},
		});
	} catch (error) {
		console.error("Error creating session:", error);
		return NextResponse.json({ error: "Invalid token" }, { status: 401 });
	}
}

export async function DELETE() {
	try {
		// Clear the session cookie
		const cookieStore = await cookies();
		cookieStore.delete("session");

		return NextResponse.json({ success: true });
	} catch (error) {
		console.error("Error clearing session:", error);
		return NextResponse.json({ error: "Failed to clear session" }, { status: 500 });
	}
}
